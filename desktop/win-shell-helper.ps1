$ErrorActionPreference = "Stop"

Add-Type -ReferencedAssemblies System.Windows.Forms, System.Drawing -TypeDefinition @'
using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;

namespace PixelPUGShell {
    public static class Native {
        public const int ABM_NEW = 0x00000000;
        public const int ABM_REMOVE = 0x00000001;
        public const int ABM_QUERYPOS = 0x00000002;
        public const int ABM_SETPOS = 0x00000003;
        public const int ABN_POSCHANGED = 0x0000001;
        public const uint ABE_TOP = 1;
        public const int WM_USER = 0x0400;
        public const int WM_APPBAR = WM_USER + 0x510;
        public const uint SWP_NOACTIVATE = 0x0010;
        public const uint SWP_SHOWWINDOW = 0x0040;
        public const uint SWP_NOSIZE = 0x0001;
        public const uint SWP_NOMOVE = 0x0002;
        public const uint KEYEVENTF_KEYUP = 0x0002;
        public static readonly IntPtr HWND_TOP = new IntPtr(0);
        public static readonly IntPtr HWND_BOTTOM = new IntPtr(1);

        [StructLayout(LayoutKind.Sequential)]
        public struct RECT {
            public int left;
            public int top;
            public int right;
            public int bottom;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct APPBARDATA {
            public uint cbSize;
            public IntPtr hWnd;
            public uint uCallbackMessage;
            public uint uEdge;
            public RECT rc;
            public IntPtr lParam;
        }

        [DllImport("shell32.dll", CallingConvention = CallingConvention.StdCall)]
        public static extern UIntPtr SHAppBarMessage(uint dwMessage, ref APPBARDATA pData);

        [DllImport("user32.dll")]
        public static extern IntPtr GetForegroundWindow();

        [DllImport("user32.dll")]
        public static extern bool GetWindowRect(IntPtr hWnd, out RECT lpRect);

        [DllImport("user32.dll", CharSet = CharSet.Auto)]
        public static extern int GetClassName(IntPtr hWnd, StringBuilder lpClassName, int nMaxCount);

        [DllImport("user32.dll")]
        public static extern bool IsIconic(IntPtr hWnd);

        [DllImport("user32.dll")]
        public static extern bool IsWindowVisible(IntPtr hWnd);

        [DllImport("user32.dll")]
        public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);

        [DllImport("user32.dll")]
        public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);

        [DllImport("user32.dll")]
        public static extern bool SetForegroundWindow(IntPtr hWnd);

        [DllImport("user32.dll")]
        public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);

        [DllImport("user32.dll")]
        public static extern bool SetProcessDPIAware();

        public static void SendKey(byte vk) {
            keybd_event(vk, 0, 0, UIntPtr.Zero);
            keybd_event(vk, 0, KEYEVENTF_KEYUP, UIntPtr.Zero);
        }
    }

    public class AppBarHost : Form {
        private bool _registered = false;
        private int _height = 54;
        private uint _ignorePid = 0;
        private bool _lastFs = false;
        private System.Windows.Forms.Timer _fsTimer;
        private Thread _stdinThread;

        public AppBarHost(uint ignorePid) {
            _ignorePid = ignorePid;
            FormBorderStyle = FormBorderStyle.None;
            ShowInTaskbar = false;
            Opacity = 0.0;
            StartPosition = FormStartPosition.Manual;
            Size = new System.Drawing.Size(1, 1);
            Location = new System.Drawing.Point(-32000, -32000);

            _fsTimer = new System.Windows.Forms.Timer();
            _fsTimer.Interval = 350;
            _fsTimer.Tick += delegate { CheckFullscreen(); };

            Load += OnHostLoad;
            FormClosing += delegate {
                if (_fsTimer != null) _fsTimer.Stop();
                RemoveBar();
            };
        }

        private void OnHostLoad(object sender, EventArgs e) {
            _fsTimer.Start();
            _stdinThread = new Thread(new ThreadStart(ReadCommandsLoop));
            _stdinThread.IsBackground = true;
            _stdinThread.Start();
        }

        private void ReadCommandsLoop() {
            try {
                while (true) {
                    string line = Console.In.ReadLine();
                    if (line == null) break;
                    string trimmed = line.Trim();
                    if (trimmed.Length == 0) continue;
                    string[] parts = trimmed.Split(' ');
                    string cmd = parts[0];

                    if (cmd == "appbar_set" && parts.Length >= 2) {
                        int h = 54;
                        if (int.TryParse(parts[1], out h)) {
                            int targetH = h;
                            InvokeSafe(delegate { SetBar(targetH); });
                        }
                    } else if (cmd == "appbar_remove") {
                        InvokeSafe(delegate { RemoveBar(); });
                    } else if (cmd == "pin_bottom" && parts.Length >= 2) {
                        long rawHwnd = 0;
                        if (long.TryParse(parts[1], out rawHwnd)) {
                            IntPtr hwnd = new IntPtr(rawHwnd);
                            Native.SetWindowPos(
                                hwnd,
                                Native.HWND_BOTTOM,
                                0, 0, 0, 0,
                                Native.SWP_NOMOVE | Native.SWP_NOSIZE | Native.SWP_NOACTIVATE
                            );
                        }
                    } else if (cmd == "pin_front" && parts.Length >= 2) {
                        long rawHwnd = 0;
                        if (long.TryParse(parts[1], out rawHwnd)) {
                            IntPtr hwnd = new IntPtr(rawHwnd);
                            Native.SetWindowPos(
                                hwnd,
                                Native.HWND_TOP,
                                0, 0, 0, 0,
                                Native.SWP_NOMOVE | Native.SWP_NOSIZE | Native.SWP_SHOWWINDOW
                            );
                            Native.SetForegroundWindow(hwnd);
                        }
                    } else if (cmd == "media_key" && parts.Length >= 2) {
                        int vk = 0;
                        if (int.TryParse(parts[1], out vk)) {
                            Native.SendKey((byte)vk);
                        }
                    } else if (cmd == "quit") {
                        break;
                    }
                }
            } catch {
            }
            InvokeSafe(delegate {
                RemoveBar();
                Close();
            });
        }

        private void InvokeSafe(MethodInvoker action) {
            try {
                if (!IsDisposed && IsHandleCreated) {
                    BeginInvoke(action);
                }
            } catch {
            }
        }

        protected override void WndProc(ref Message m) {
            if (m.Msg == Native.WM_APPBAR && m.WParam.ToInt32() == Native.ABN_POSCHANGED) {
                if (_registered) ApplyBarPos(_height);
            }
            base.WndProc(ref m);
        }

        private Native.APPBARDATA MakeData() {
            Native.APPBARDATA abd = new Native.APPBARDATA();
            abd.cbSize = (uint)Marshal.SizeOf(typeof(Native.APPBARDATA));
            abd.hWnd = Handle;
            abd.uCallbackMessage = (uint)Native.WM_APPBAR;
            abd.uEdge = Native.ABE_TOP;
            return abd;
        }

        public void SetBar(int heightPx) {
            _height = heightPx;
            if (!_registered) {
                Native.APPBARDATA abd = MakeData();
                Native.SHAppBarMessage(Native.ABM_NEW, ref abd);
                _registered = true;
            }
            ApplyBarPos(heightPx);
        }

        private void ApplyBarPos(int heightPx) {
            System.Drawing.Rectangle b = Screen.PrimaryScreen.Bounds;
            Native.APPBARDATA abd = MakeData();
            abd.uEdge = Native.ABE_TOP;
            abd.rc.left = b.Left;
            abd.rc.top = b.Top;
            abd.rc.right = b.Right;
            abd.rc.bottom = b.Top + heightPx;
            Native.SHAppBarMessage(Native.ABM_QUERYPOS, ref abd);
            abd.rc.bottom = abd.rc.top + heightPx;
            Native.SHAppBarMessage(Native.ABM_SETPOS, ref abd);
            Console.Out.WriteLine(string.Format(
                "{{\"event\":\"appbar\",\"left\":{0},\"top\":{1},\"right\":{2},\"bottom\":{3}}}",
                abd.rc.left, abd.rc.top, abd.rc.right, abd.rc.bottom
            ));
            Console.Out.Flush();
        }

        public void RemoveBar() {
            if (_registered) {
                try {
                    Native.APPBARDATA abd = MakeData();
                    Native.SHAppBarMessage(Native.ABM_REMOVE, ref abd);
                } catch {
                }
                _registered = false;
            }
        }

        private void CheckFullscreen() {
            IntPtr fg = Native.GetForegroundWindow();
            bool isFs = false;
            if (fg != IntPtr.Zero && Native.IsWindowVisible(fg) && !Native.IsIconic(fg)) {
                uint pid = 0;
                Native.GetWindowThreadProcessId(fg, out pid);
                if (pid != _ignorePid) {
                    StringBuilder sb = new StringBuilder(128);
                    Native.GetClassName(fg, sb, sb.Capacity);
                    string cls = sb.ToString();
                    if (cls != "Progman" && cls != "WorkerW" && cls != "Shell_TrayWnd" &&
                        cls != "Shell_SecondaryTrayWnd" && cls != "Windows.UI.Core.CoreWindow") {
                        Native.RECT r;
                        if (Native.GetWindowRect(fg, out r)) {
                            System.Drawing.Rectangle s = Screen.PrimaryScreen.Bounds;
                            isFs = r.left <= s.Left + 2 && r.top <= s.Top + 2 &&
                                   r.right >= s.Right - 2 && r.bottom >= s.Bottom - 2;
                        }
                    }
                }
            }
            if (isFs != _lastFs) {
                _lastFs = isFs;
                Console.Out.WriteLine(string.Format("{{\"event\":\"fullscreen\",\"active\":{0}}}", isFs ? "true" : "false"));
                Console.Out.Flush();
            }
        }
    }
}
'@

try { [PixelPUGShell.Native]::SetProcessDPIAware() | Out-Null } catch {}

$parentPid = 0
if ($args.Length -gt 0) {
    [uint32]::TryParse($args[0], [ref]$parentPid) | Out-Null
}

$hostForm = New-Object PixelPUGShell.AppBarHost([uint32]$parentPid)
try {
    [System.Windows.Forms.Application]::Run($hostForm)
} finally {
    $hostForm.RemoveBar()
    $hostForm.Dispose()
}
