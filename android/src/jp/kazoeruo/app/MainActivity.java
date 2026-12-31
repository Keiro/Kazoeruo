package jp.kazoeruo.app;

import android.app.Activity;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.Map;

/** アプリの中に入れたゲーム（docs/ の写し）を、全画面の WebView で動かす。 */
public class MainActivity extends Activity {
    // ESモジュールと fetch は file:// では動かないので、https のページとして assets から返す。
    // このドメインはその用途のために予約されていて、実際に通信することはない。
    private static final String HOST = "appassets.androidplatform.net";
    private static final Map<String, String> TYPES = Map.of(
        "html", "text/html", "js", "text/javascript", "css", "text/css",
        "json", "application/json", "png", "image/png", "woff2", "font/woff2");

    // 「もどる」：説明を閉じる → えらぶ画面にもどる → （false なら）アプリを出る
    private static final String BACK = "(()=>{const d=document.querySelector('dialog[open]');if(d){d.close();return true}"
        + "const b=document.querySelector('.play .back,.finale .go.sub');if(!b)return false;"
        + "b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));return true})()";

    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.sky));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true); // えらんだレベルをおぼえておく
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setTextZoom(100); // 端末の文字サイズ設定で、画面がくずれないように
        web.setWebViewClient(new Client());
        setContentView(web);
        web.loadUrl("https://" + HOST + "/index.html");
    }

    private final class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            String path = url.getPath();
            if (HOST.equals(url.getHost()) && path != null) {
                String type = TYPES.getOrDefault(path.substring(path.lastIndexOf('.') + 1), "application/octet-stream");
                String charset = type.startsWith("text/") || type.endsWith("json") ? "utf-8" : null;
                try {
                    return new WebResourceResponse(type, charset, getAssets().open("www" + path));
                } catch (IOException e) {
                    // 下で 404 を返す
                }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return !HOST.equals(request.getUrl().getHost()); // ゲームの外へは出ない
        }

        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            recreate(); // メモリー不足などで画面が止められたら、はじめから開きなおす
            return true;
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript(BACK, handled -> { if (!"true".equals(handled)) finish(); });
    }

    @Override
    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) {
            web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
