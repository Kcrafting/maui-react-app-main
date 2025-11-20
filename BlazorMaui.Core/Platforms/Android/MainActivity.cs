using Android.App;
using Android.Content.PM;
using Android.OS;
using Android.Views;
using AndroidX.Core.View;

using AView = Android.Views.View;
using WebView = Android.Webkit.WebView;
using Color = Android.Graphics.Color;
using Debug = System.Diagnostics.Debug;

namespace BlazorMaui.Core;

[Activity(
        Theme = "@style/Maui.MainTheme",
        MainLauncher = true,
        ConfigurationChanges = ConfigChanges.ScreenSize | ConfigChanges.Orientation | ConfigChanges.UiMode |
                              ConfigChanges.ScreenLayout | ConfigChanges.SmallestScreenSize | ConfigChanges.Density)]
public class MainActivity : MauiAppCompatActivity
{
    protected override void OnCreate(Bundle? savedInstanceState)
    {
        base.OnCreate(savedInstanceState);
#if DEBUG
        WebView.SetWebContentsDebuggingEnabled(true);
#endif
        ApplyImmersive();
    }

    protected override void OnPostResume()
    {
        base.OnPostResume();
        ApplyImmersive(); // 兜底
    }

    private void ApplyImmersive()
    {
        var window = Window!;
        Debug.WriteLine("[Immersion] apply");

        // 内容延伸进系统栏
        WindowCompat.SetDecorFitsSystemWindows(window, false);

        // 透明系统栏
        window.SetStatusBarColor(Color.Transparent);
        window.SetNavigationBarColor(Color.Transparent);

        // 使用浅底 + 深色图标
        var controller = WindowCompat.GetInsetsController(window, window.DecorView);
        controller.AppearanceLightStatusBars = true;        // 深色图标
        controller.AppearanceLightNavigationBars = true;    // 深色图标
        controller.SystemBarsBehavior = WindowInsetsControllerCompat.BehaviorShowTransientBarsBySwipe;

        if (OperatingSystem.IsAndroidVersionAtLeast(28))
            window.Attributes!.LayoutInDisplayCutoutMode = LayoutInDisplayCutoutMode.ShortEdges;

        var content = window.DecorView.FindViewById(Android.Resource.Id.Content);
        if (content is not null)
        {
            // 只保留底部/侧边内边距，顶部不加，让背景能填满状态栏区域
            ViewCompat.SetOnApplyWindowInsetsListener(content, new BottomInsetsListener());
            ViewCompat.RequestApplyInsets(content);

            // 首帧前填充浅色背景，避免黑闪
            content.SetBackgroundColor(Color.ParseColor("#FDFDFE"));
        }
    }

    private sealed class BottomInsetsListener : Java.Lang.Object, IOnApplyWindowInsetsListener
    {
        public WindowInsetsCompat OnApplyWindowInsets(AView v, WindowInsetsCompat insets)
        {
            var sys = insets.GetInsets(WindowInsetsCompat.Type.SystemBars());
            v.SetPadding(sys.Left, 0, sys.Right, sys.Bottom); // top = 0
            return insets;
        }
    }
}
