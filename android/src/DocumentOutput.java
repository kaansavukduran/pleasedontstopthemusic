package com.kaansavukduran.pleasedontstopthemusic;

import android.net.Uri;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import java.io.*;

/**
 * Stage one Blob in a private temporary file. Only the system document
 * picker can select a destination, never a path or URI supplied by JS.
 */
public final class DocumentOutput {
    private final MusicActivity activity;
    private File pending;
    private FileOutputStream stream;
    private String title;

    DocumentOutput(MusicActivity host) { activity = host; }

    @JavascriptInterface public synchronized boolean begin(String name) {
        if (pending != null || name == null || name.trim().isEmpty() || name.length() > 220)
            return false;
        try {
            title = name.replace('/', '_').replace('\\', '_');
            pending = File.createTempFile("score-", ".part", activity.getCacheDir());
            stream = new FileOutputStream(pending);
            return true;
        } catch (IOException e) {
            cancel();
            return false;
        }
    }

    @JavascriptInterface public synchronized boolean append(String encoded) {
        if (stream == null || encoded == null || encoded.length() > 131072) return false;
        try {
            stream.write(Base64.decode(encoded, Base64.NO_WRAP));
            return true;
        } catch (IOException | IllegalArgumentException e) {
            cancel();
            return false;
        }
    }

    @JavascriptInterface public synchronized void finish() {
        if (stream == null) return;
        try {
            stream.close();
            stream = null;
            String name = title;
            activity.runOnUiThread(() -> activity.askToSave(name, MusicActivity.type(name)));
        } catch (IOException e) {
            cancel();
            activity.runOnUiThread(() -> activity.notice("Geçici dosya yazılamadı."));
        }
    }

    @JavascriptInterface public synchronized void cancel() {
        if (stream != null) {
            try { stream.close(); } catch (IOException ignored) {}
            stream = null;
        }
        if (pending != null) pending.delete();
        pending = null;
    }

    synchronized void saveTo(Uri target) {
        if (pending == null) return;
        if (target == null) { cancel(); return; }
        File file = pending;
        pending = null;
        new Thread(() -> {
            try (InputStream input = new FileInputStream(file);
                 OutputStream result = activity.getContentResolver().openOutputStream(target, "wt")) {
                if (result == null) throw new IOException("Kaydetme hedefi açılamadı");
                byte[] bytes = new byte[65536];
                int count;
                while ((count = input.read(bytes)) != -1) result.write(bytes, 0, count);
                result.flush();
            } catch (IOException | SecurityException e) {
                activity.runOnUiThread(() -> activity.notice("Kaydedilemedi. Başka bir konum dene."));
                return;
            } finally {
                file.delete();
            }
            activity.runOnUiThread(() -> activity.notice("Dosya kaydedildi."));
        }, "SaveScore").start();
    }

    @JavascriptInterface public void printPage() { activity.runOnUiThread(activity::print); }
}
