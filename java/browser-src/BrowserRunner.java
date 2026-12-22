package lwc;
import java.io.*;
import java.lang.reflect.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import javax.tools.*;

public final class BrowserRunner {
    private static final int LIMIT = 100000;
    static class Limited extends OutputStream {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        boolean clipped;
        public void write(int b) { if (bytes.size() < LIMIT) bytes.write(b); else clipped = true; }
        public void write(byte[] b, int o, int n) {
            int count = Math.min(n, LIMIT - bytes.size());
            bytes.write(b, o, count); if (count < n) clipped = true;
        }
        public String toString() {
            return new String(bytes.toByteArray(), StandardCharsets.UTF_8) + (clipped ? "\n[Output truncated]" : "");
        }
    }
    static String q(String s) {
        StringBuilder b = new StringBuilder("\"");
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '"' || c == '\\') b.append('\\').append(c);
            else if (c < 32) b.append(String.format("\\u%04x", (int)c));
            else b.append(c);
        }
        return b.append('"').toString();
    }
    static String result(int id, String desc, String out, String err, String compile) {
        return "{\"status\":{\"id\":" + id + ",\"description\":" + q(desc) +
            "},\"stdout\":" + q(out) + ",\"stderr\":" + q(err) + ",\"compile_output\":" + q(compile) + "}";
    }
    static String[] lines(String s) { return s.isEmpty() ? new String[0] : s.split("\\n", -1); }
    public static String run(String outputRoot, String sourceRoot, String names, String input, String args, String opts) {
        Path dir = null;
        PrintStream previousOut = System.out, previousErr = System.err;
        InputStream previousIn = System.in;
        Limited out = new Limited(), err = new Limited(), compile = new Limited();
        try {
            JavaCompiler compiler = ToolProvider.getSystemJavaCompiler();
            if (compiler == null) return result(13, "Browser compiler unavailable", "", "The Java runtime does not expose javac. Select a remote engine in Build options.", "");
            dir = Files.createTempDirectory(Paths.get(outputRoot), "lwc-java-");
            List<String> flags = new ArrayList<>(Arrays.asList("-encoding", "UTF-8", "-proc:none", "-d", dir.toString(), "-classpath", dir.toString()));
            for (String option : lines(opts)) {
                if (!option.matches("-Xlint(:[a-zA-Z0-9_,+-]+)?|-g(:[a-zA-Z,]+)?|-g:none|-nowarn|-parameters|-Werror"))
                    return result(6, "Unsupported compiler option", "", "", "Browser engine does not support option: " + option);
                flags.add(option);
            }
            for (String name : lines(names)) {
                if (!name.matches("[a-zA-Z_$][a-zA-Z0-9_$]*\\.java"))
                    return result(6, "Invalid source filename", "", "", name);
                flags.add(Paths.get(sourceRoot, name).toString());
            }
            int status = compiler.run(null, compile, compile, flags.toArray(new String[0]));
            if (status != 0) return result(6, "Compilation error", "", "", compile.toString());
            try (URLClassLoader loader = new URLClassLoader(new URL[]{dir.toUri().toURL()}, BrowserRunner.class.getClassLoader())) {
                System.setIn(new ByteArrayInputStream(input.getBytes(StandardCharsets.UTF_8)));
                System.setOut(new PrintStream(out, true, "UTF-8"));
                System.setErr(new PrintStream(err, true, "UTF-8"));
                try {
                    Class<?> main = Class.forName("Main", true, loader);
                    Method method = main.getDeclaredMethod("main", String[].class);
                    if (!Modifier.isStatic(method.getModifiers()) || method.getReturnType() != void.class) throw new NoSuchMethodException("Expected static void main(String[] args)");
                    method.setAccessible(true);
                    method.invoke(null, (Object) lines(args));
                    return result(3, "Browser Java 17", out.toString(), err.toString(), compile.toString());
                } catch (Throwable e) {
                    Throwable cause = e instanceof InvocationTargetException && e.getCause() != null ? e.getCause() : e;
                    cause.printStackTrace(System.err);
                    return result(11, "Runtime error", out.toString(), err.toString(), compile.toString());
                }
            }
        } catch (Throwable e) {
            return result(13, "Browser compiler unavailable", out.toString(), e.toString(), compile.toString());
        } finally {
            System.setIn(previousIn); System.setOut(previousOut); System.setErr(previousErr);
            if (dir != null) {
                try (java.util.stream.Stream<Path> stream = Files.walk(dir)) {
                    stream.sorted(Comparator.reverseOrder()).forEach(p -> { try { Files.deleteIfExists(p); } catch(IOException ignored) {} });
                } catch (IOException ignored) {}
            }
        }
    }
}
