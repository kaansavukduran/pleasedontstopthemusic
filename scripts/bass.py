"""Rebuild the embedded solo pizzicato bank from verified VSCO 2 CE recordings."""
import argparse
import base64
import hashlib
import io
import warnings
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen

import numpy as np
from scipy import signal
from scipy.io import wavfile


REVISION = '440300901dfe9275fd84e0b7763af1f8443ae62e'
SOURCE = f'https://raw.githubusercontent.com/sgossner/VSCO-2-CE/{REVISION}/Strings/Solo%20Contrabass/Pizz/'
OUTPUT = Path(__file__).resolve().parents[1] / 'web/studio/bass.js'
# Concert MIDI root, source file suffix, measured tuning in cents, source SHA-256.
RECORDINGS = {
    28: ('E0_v3_rr1', -3, '790d1a480a0f38216d30ad6e9152bd26a744d9d651a7e822e1fe58883a9c673f'),
    31: ('G0_v3_rr1', 0, '9dc3c010e20999e524a7694abf27c12fb55296f2d9946d70917fa82b1d076136'),
    34: ('A#0_v3_rr2', 6, '47ca23f0950ab1ad7c07fd3d4743d826985cc3b79f997c372ead51ebd538a60b'),
    38: ('D1_v1_rr2', 1, '4f17f7c828a9d9123c8c6498a27aa6b7a2772a5b937183f3d622f41f56ce21ce'),
    40: ('E1_v3_rr1', 0, '7628daebe4a9f8524d46e6d58eee811f437e73c77eb6c21396152af58a062506'),
    42: ('F#1_v1_rr2', -5, '7aece8942bd894dd7f6ed899f11a6c6a5d15ab5266a4a32f68e32babc99c3a08'),
    45: ('A1_v1_rr1', 34, 'c88e632ac4f716d4e85112d6ea5bbe2d27d67019296787c25d27178a9e5f18ac'),
    49: ('C#2_v1_rr1', 4, '41804fc70cf82bd1c475611e315b14b1adf5effbd3369028302a681b54064b3f'),
    52: ('E2_v1_rr2', 1, '24278fedd0c37885bc109bfa4620b32f447cd031d328f393cdc58898ff42cc37'),
    59: ('B2_v1_rr1', -12, '58d70398829e87b9bd3b43fb3d384d9bc3e0aa9bfe70175ec2f4e7a914226c8b'),
}


def high_register_tail(x):
    # B2 in the source naming scheme measures 245.15 Hz (about 180 frames
    # per cycle). Leave the first 367 ms intact. Then overlap nine cycles of
    # each successive five-cycle advance. This preserves pitch and provides
    # a natural release even when playing the top G eight semitones faster.
    hop = 9 * 180
    fade = np.sin(np.linspace(0, np.pi / 2, hop)) ** 2
    out = np.empty(100 * hop)
    out[:11*hop] = x[:11*hop]
    for i in range(10, 99):
        j = i * hop
        pos = 9 * hop + (i-9) * 5 * 180
        out[j:j+hop] += (x[pos:pos+hop] - out[j:j+hop]) * fade
        out[j+hop:j+2*hop] = x[pos+hop:pos+2*hop]
    return out


def encode(data, root):
    with warnings.catch_warnings():
        warnings.simplefilter('ignore', wavfile.WavFileWarning)
        rate, frames = wavfile.read(io.BytesIO(data))
    if rate != 44100 or frames.shape[1] != 2:
        raise ValueError('Expected stereo WAV at 44.1 kHz')
    mono = frames.astype(np.float64).mean(axis=1)
    highpass = signal.butter(3, 26, 'highpass', fs=rate, output='sos')
    mono = signal.sosfiltfilt(highpass, mono)
    if root == 59:
        mono = high_register_tail(mono)
    x = signal.resample_poly(mono, 160, 441)[:57600 if root == 59 else 40960]
    # Shorten two unusually resonant tails and match early levels.
    if root in (38, 42):
        x *= np.exp(-np.arange(len(x)) / 16000 * (1.35 if root == 38 else .75))
    rms = np.mean(x[:3200] ** 2) ** .5
    x *= min(.68 / np.max(np.abs(x)), .215 / rms)
    x[:24] *= np.sin(np.linspace(0, np.pi / 2, 24)) ** 2
    x[-4800:] *= np.cos(np.linspace(0, np.pi / 2, 4800)) ** 2
    # Square-root companding keeps quantization noise low in the decay.
    q = (np.rint(np.sign(x) * np.sqrt(np.abs(x)) * 2047) + 2048).astype(np.uint16)
    a, b = q[::2], q[1::2]
    packed = np.column_stack([a >> 4, (a << 4) | (b >> 8), b]).astype(np.uint8)
    return base64.b64encode(packed.tobytes()).decode('ascii')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--samples', type=Path, help='Use WAVs from a local Pizz directory')
    args = parser.parse_args()
    entries = []
    for root, (suffix, cents, digest) in RECORDINGS.items():
        name = f'BKCtbss_Pizz_{suffix}.wav'
        if args.samples:
            data = (args.samples / name).read_bytes()
        else:
            with urlopen(SOURCE + quote(name), timeout=30) as response:
                data = response.read()
        if hashlib.sha256(data).hexdigest() != digest:
            raise ValueError(f'Unexpected recording: {name}')
        entries.append(f"    {root}: [{cents}, '{encode(data, root)}'],")
    source = OUTPUT.read_text(encoding='utf-8')
    start = source.index('    // BEGIN samples\n') + len('    // BEGIN samples\n')
    end = source.index('    // END samples', start)
    source = source[:start] + '\n'.join(entries) + '\n' + source[end:]
    if len(source.encode('utf-8')) >= 1_000_000:
        raise ValueError('Embedded bank exceeds size limit')
    OUTPUT.write_text(source, encoding='utf-8')


if __name__ == '__main__':
    main()
