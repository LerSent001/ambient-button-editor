// Host the same self-contained document in the platform browser engine. Submit
// navigation delivers a native action without a script bridge or a network call.
function mobileDocument(snippet){
 const head='<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,form{margin:0;width:100%;height:100%;background:transparent}form{display:grid;place-items:center}</style>';
 return '<!doctype html>'+head+'<form method="get" action="https://lumen.invalid/activate">'+snippet.replace('<button type="button"','<button type="submit"')+'</form>';
}
function mobileCode(platform,snippet,width,height){
 const html=mobileDocument(snippet);
 if(platform==='ios'){
  // A custom button label can itself contain Swift raw-string delimiters.
  let delimiter='#';
  while(html.includes('"""'+delimiter)||html.includes('\\'+delimiter))delimiter+='#';
  return `import SwiftUI
import WebKit

// LumenButton { /* handle tap */ }.frame(width: ${width}, height: ${height})
struct LumenButton: UIViewRepresentable {
    var onTap: () -> Void = {}

    final class Coordinator: NSObject, WKNavigationDelegate {
        var onTap: () -> Void
        init(_ onTap: @escaping () -> Void) { self.onTap = onTap }

        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            let url = action.request.url
            if url?.host == "lumen.invalid", url?.path == "/activate" {
                decisionHandler(.cancel)
                onTap()
                return
            }
            decisionHandler(url?.scheme == "about" ? .allow : .cancel)
        }
    }

    func makeCoordinator() -> Coordinator { Coordinator(onTap) }
    func makeUIView(context: Context) -> WKWebView {
        let view = WKWebView()
        view.isOpaque = false
        view.backgroundColor = .clear
        view.scrollView.backgroundColor = .clear
        view.scrollView.isScrollEnabled = false
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.navigationDelegate = context.coordinator
        view.loadHTMLString(Self.document, baseURL: nil)
        return view
    }
    func updateUIView(_ view: WKWebView, context: Context) { context.coordinator.onTap = onTap }

    private static let document = ${delimiter}"""
${html}
"""${delimiter}
}`;
 }
 if(platform!=='android')throw Error('Unknown mobile export');
 // Each Java string must fit inside the class-file modified UTF-8 limit.
 const chunks=html.match(/[\s\S]{1,8000}/gu);
 return `// LumenButton.java — add your app's package declaration above these imports.
import android.content.Context;
import android.graphics.Color;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.view.ViewGroup;

// LumenButton button = new LumenButton(this);
// button.setOnClickListener(v -> { /* handle tap */ });
// container.addView(button);
public class LumenButton extends WebView {
    public LumenButton(Context context) {
        super(context);
        float density = getResources().getDisplayMetrics().density;
        setLayoutParams(new ViewGroup.LayoutParams(Math.round(${width} * density), Math.round(${height} * density)));
        setBackgroundColor(Color.TRANSPARENT);
        setHorizontalScrollBarEnabled(false);
        setVerticalScrollBarEnabled(false);
        setOverScrollMode(OVER_SCROLL_NEVER);${snippet.includes('<script>')?'\n        getSettings().setJavaScriptEnabled(true);':''}
        setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return activate(request.getUrl().toString());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return activate(url);
            }
            private boolean activate(String url) {
                if (url.equals("https://lumen.invalid/activate") || url.equals("https://lumen.invalid/activate?"))
                    LumenButton.this.performClick();
                return true;
            }
        });
        loadDataWithBaseURL("https://lumen.invalid/", document(), "text/html", "UTF-8", null);
    }

    private static String document() {
        StringBuilder html = new StringBuilder(${html.length});
${chunks.map(chunk=>'        html.append('+JSON.stringify(chunk)+');').join('\n')}
        return html.toString();
    }
}`;
}
