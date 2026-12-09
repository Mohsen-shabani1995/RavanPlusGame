using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Threading;

// Built on the packaging PC for the .NET Framework supplied with Windows PowerShell.
public sealed class RavanPlusStaticSite
{
    private readonly Dictionary<string, string> files =
        new Dictionary<string, string>(StringComparer.Ordinal);
    private readonly string instance;
    private readonly Semaphore workers = new Semaphore(24, 24);
    private volatile bool running;
    public bool Running { get { return running; } }

    public RavanPlusStaticSite(string root)
    {
        var directory = new DirectoryInfo(root);
        IndexDirectory(directory, "/");
        using (var hash = SHA256.Create())
            instance = Convert.ToBase64String(hash.ComputeHash(
                Encoding.UTF8.GetBytes(directory.FullName.ToUpperInvariant())));
    }

    private void IndexDirectory(DirectoryInfo directory, string prefix)
    {
        if ((directory.Attributes & FileAttributes.ReparsePoint) != 0) return;
        foreach (var file in directory.GetFiles())
            if ((file.Attributes & FileAttributes.ReparsePoint) == 0)
                files.Add(prefix + file.Name, file.FullName);
        foreach (var child in directory.GetDirectories())
            IndexDirectory(child, prefix + child.Name + "/");
    }

    public bool IsAlreadyServing(string url)
    {
        var request = (HttpWebRequest)WebRequest.Create(url);
        request.Method = "HEAD";
        request.Proxy = null;
        request.Timeout = 1200;
        request.AllowAutoRedirect = false;
        try
        {
            using (var response = (HttpWebResponse)request.GetResponse())
                return response.StatusCode == HttpStatusCode.OK &&
                    response.Headers["X-RavanPlus-Game"] == instance;
        }
        catch (WebException) { return false; }
    }

    public void Start(TcpListener listener, int port)
    {
        var host = "127.0.0.1:" + port.ToString(CultureInfo.InvariantCulture);
        running = true;
        var thread = new Thread(delegate()
        {
            try
            {
                while (true)
                {
                    var client = listener.AcceptTcpClient();
                    workers.WaitOne();
                    ThreadPool.QueueUserWorkItem(delegate
                    {
                        try { using (client) Serve(client, host); }
                        catch (IOException) { } // Reloading a tab can cancel an asset transfer.
                        catch (SocketException) { }
                        catch (UnauthorizedAccessException) { }
                        finally { workers.Release(); }
                    });
                }
            }
            catch (SocketException) { }
            catch (ObjectDisposedException) { }
            finally { running = false; }
        });
        thread.IsBackground = true;
        thread.Start();
    }

    private static string[] ReadHeader(NetworkStream stream)
    {
        var bytes = new byte[16384];
        int count = 0;
        while (count < bytes.Length)
        {
            int added = stream.Read(bytes, count, bytes.Length - count);
            if (added == 0) return null;
            int start = Math.Max(0, count - 3);
            count += added;
            for (int i = start; i + 3 < count; i++)
                if (bytes[i] == 13 && bytes[i + 1] == 10 &&
                    bytes[i + 2] == 13 && bytes[i + 3] == 10)
                    return Encoding.ASCII.GetString(bytes, 0, i)
                        .Split(new[] { "\r\n" }, StringSplitOptions.None);
        }
        return null;
    }

    private void Serve(TcpClient client, string expectedHost)
    {
        client.ReceiveTimeout = 4000;
        client.SendTimeout = 15000;
        var stream = client.GetStream();
        string[] header = ReadHeader(stream);
        if (header == null) return;
        string[] request = header[0].Split(' ');
        string host = null;
        for (int i = 1; i < header.Length; i++)
            if (header[i].StartsWith("Host:", StringComparison.OrdinalIgnoreCase))
            {
                if (host != null) { Respond(stream, "400 Bad Request"); return; }
                host = header[i].Substring(5).Trim();
            }
        if (request.Length != 3 || host != expectedHost || !request[1].StartsWith("/"))
        { Respond(stream, "400 Bad Request"); return; }
        if (request[0] != "GET" && request[0] != "HEAD")
        { Respond(stream, "405 Method Not Allowed"); return; }
        string path = Uri.UnescapeDataString(request[1].Split('?')[0]);
        if (path.EndsWith("/")) path += "index.html";
        string file;
        if (!files.TryGetValue(path, out file))
        { Respond(stream, "404 Not Found"); return; }
        using (var source = File.OpenRead(file))
        {
            Respond(stream, "200 OK", source.Length, MimeType(file));
            if (request[0] == "GET") source.CopyTo(stream, 65536);
        }
    }

    private void Respond(NetworkStream stream, string status, long length = 0, string type = "text/plain")
    {
        string header = "HTTP/1.1 " + status + "\r\nContent-Length: " +
            length.ToString(CultureInfo.InvariantCulture) + "\r\nContent-Type: " + type +
            "\r\nConnection: close\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff" +
            "\r\nX-RavanPlus-Game: " + instance + "\r\n\r\n";
        byte[] bytes = Encoding.ASCII.GetBytes(header);
        stream.Write(bytes, 0, bytes.Length);
    }

    private static string MimeType(string file)
    {
        switch (Path.GetExtension(file).ToLowerInvariant())
        {
            case ".html": return "text/html; charset=utf-8";
            case ".css": return "text/css; charset=utf-8";
            case ".js": case ".mjs": return "text/javascript; charset=utf-8";
            case ".json": return "application/json; charset=utf-8";
            case ".png": return "image/png";
            case ".jpg": case ".jpeg": return "image/jpeg";
            case ".webp": return "image/webp";
            case ".svg": return "image/svg+xml";
            case ".ico": return "image/x-icon";
            case ".woff": return "font/woff";
            case ".woff2": return "font/woff2";
            case ".wasm": return "application/wasm";
            default: return "application/octet-stream";
        }
    }
}
