package com.kaansavukduran.pleasedontstopthemusic;

import android.app.Activity;
import android.content.Intent;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintManager;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Locale;

/** Isolated viewer for the assets bundled in this APK. No internet permission. */
public final class MusicActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/index.html";
    private static final int OPEN = 1, SAVE = 2;
    private WebView view;
    private DocumentOutput output;
    private ValueCallback<Uri[]> importCallback;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        view = new WebView(this);
        view.setBackgroundColor(Color.rgb(25,27,32));
        FrameLayout container = new FrameLayout(this);
        container.setBackgroundColor(Color.rgb(25,27,32));
        container.addView(view);
        if (Build.VERSION.SDK_INT >= 35) {
            container.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets size = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(size.left, size.top, size.right, size.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(container);

        WebSettings s = view.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBlockNetworkLoads(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        CookieManager.getInstance().setAcceptCookie(false);

        output = new DocumentOutput(this);
        view.addJavascriptInterface(output, "AudioFiles");
        view.setWebViewClient(new LocalSite(getAssets()));
        view.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView web, ValueCallback<Uri[]> result,
                                                       FileChooserParams params) {
                if (importCallback != null) importCallback.onReceiveValue(null);
                importCallback = result;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try {
                    startActivityForResult(intent, OPEN);
                } catch (android.content.ActivityNotFoundException e) {
                    importCallback = null;
                    result.onReceiveValue(null);
                    notice("Dosya seçici bulunamadı.");
                }
                return true;
            }
        });
        view.loadUrl(HOME);
    }

    void askToSave(String name, String type) {
        Intent save = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType(type)
                .putExtra(Intent.EXTRA_TITLE, name);
        try {
            startActivityForResult(save, SAVE);
        } catch (android.content.ActivityNotFoundException e) {
            output.cancel();
            notice("Dosya kaydetme aracı bulunamadı.");
        }
    }

    void print() {
        PrintManager service = getSystemService(PrintManager.class);
        if (service == null) {
            notice("Bu cihazda yazdırma kullanılamıyor.");
            return;
        }
        String name = "Partisyon";
        service.print(name, view.createPrintDocumentAdapter(name), null);
    }

    @Override protected void onActivityResult(int code, int status, Intent data) {
        super.onActivityResult(code, status, data);
        Uri selected = (status == RESULT_OK && data != null) ? data.getData() : null;
        if (selected != null && !"content".equals(selected.getScheme())) selected = null;
        if (code == OPEN && importCallback != null) {
            importCallback.onReceiveValue(selected == null ? null : new Uri[]{selected});
            importCallback = null;
        }
        if (code == SAVE) output.saveTo(selected);
    }

    void notice(String message) {
        if (!isDestroyed()) Toast.makeText(this, message, Toast.LENGTH_SHORT).show();
    }

    @Override public void onBackPressed() {
        if (view.canGoBack()) view.goBack();
        else super.onBackPressed();
    }

    @Override protected void onPause() { view.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); view.onResume(); }
    @Override protected void onDestroy() {
        if (importCallback != null) importCallback.onReceiveValue(null);
        view.removeJavascriptInterface("AudioFiles");
        view.destroy();
        output.cancel();
        super.onDestroy();
    }

    static String type(String name) {
        String ext = name.substring(name.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        switch (ext) {
            case "mjs": case "js": return "text/javascript";
            case "json": return "application/json";
            case "svg": return "image/svg+xml";
            case "woff": return "font/woff";
            case "woff2": return "font/woff2";
            case "wav": return "audio/wav";
            case "zip": return "application/zip";
            case "webmanifest": return "application/manifest+json";
            case "mid": case "midi": return "audio/midi";
            case "musicxml": return "application/vnd.recordare.musicxml+xml";
            case "wasm": return "application/wasm";
            default:
                String type = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                return type == null ? "application/octet-stream" : type;
        }
    }

    private static final class LocalSite extends WebViewClient {
        private final AssetManager assets;
        private final String bridge;

        LocalSite(AssetManager manager) {
            assets = manager;
            try (InputStream input = assets.open("downloads.js")) {
                ByteArrayOutputStream holder = new ByteArrayOutputStream();
                byte[] bytes = new byte[4096];
                int n;
                while ((n = input.read(bytes)) != -1) holder.write(bytes, 0, n);
                bridge = new String(holder.toByteArray(), StandardCharsets.UTF_8);
            } catch (IOException e) {
                throw new IllegalStateException("Eksik uygulama dosyası", e);
            }
        }

        private static boolean ownOrigin(Uri uri) {
            return "https".equals(uri.getScheme()) && HOST.equals(uri.getAuthority());
        }

        private static boolean localPage(Uri uri) {
            String path = uri.getPath();
            return ownOrigin(uri) && ("/index.html".equals(path) || "/giris/index.html".equals(path));
        }

        @Override public boolean shouldOverrideUrlLoading(WebView web, WebResourceRequest req) {
            return !localPage(req.getUrl());
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView web, WebResourceRequest req) {
            Uri uri = req.getUrl();
            String path = uri.getPath();
            if (ownOrigin(uri) && path != null && path.startsWith("/")
                    && !path.contains("..") && path.indexOf('\\') == -1
                    && (!req.isForMainFrame() || localPage(uri))) {
                try {
                    InputStream data = assets.open("web" + path, AssetManager.ACCESS_STREAMING);
                    String type = type(path);
                    String encoding = type.startsWith("text/") ? "UTF-8" : null;
                    return new WebResourceResponse(type, encoding, 200, "OK",
                            Collections.singletonMap("Content-Security-Policy",
                                "default-src 'self' data: blob:; script-src 'self'; "
                                + "style-src 'self' 'unsafe-inline'; frame-src 'none'; object-src 'none'; "
                                + "base-uri 'self'; form-action 'none'"), data);
                } catch (IOException ignored) { /* no unbundled resources */ }
            }
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                    Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }

        @Override public void onPageFinished(WebView web, String url) {
            Uri uri = Uri.parse(url);
            if (localPage(uri)) {
                web.evaluateJavascript(bridge, null);
            }
        }
    }
}
