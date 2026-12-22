# Browser Java engine (experimental)
The editor defaults to **Browser Java 17**, using CheerpJ Core 5.0 from its CDN and the OpenJDK compiler through a small Java bridge. No Java source is submitted to a compiler service in this mode. First loading needs internet; offline use is not guaranteed. The Community licence covers eligible educational use and requires attribution (included in the editor). See https://cheerpj.com/licensing/.

- Keep the main class named Main with static void main(String[] args).
- Supply Scanner input in stdin before Run. Output and errors appear when the run finishes.
- Upload plain .java helper files in Project files (default package; the editor overrides Main.java); non-source assets and external dependencies are not used by browser mode.
- Browser compiler options support -Xlint, -g, -nowarn, -parameters and -Werror. Arguments can be quoted.
- Stop discards the iframe; the startup deadline is 150 seconds and the compile/run deadline is 60 seconds. Browser process scheduling can delay cancellation of pathological programs. This is not a hardened sandbox for hostile third-party programs; run only trusted code. Output is capped at 100,000 bytes per stream.
- Judge0 and Wandbox are manual alternatives. They send code/input to external servers; switching is never automatic. Service availability is not guaranteed.
- Runtime integration depends on CheerpJ exposing javax.tools.ToolProvider and on its browser virtual filesystem.

## Build the bridge
From java/ with a full JDK installed:
```sh
mkdir -p /tmp/lwc-java-classes
javac --release 17 -d /tmp/lwc-java-classes browser-src/BrowserRunner.java
jar cf browser-runner.jar -C /tmp/lwc-java-classes .
```
The bridge was tested on a desktop Java 21 JVM with Java 17 classfile target for successful compilation, Scanner input, array processing, a helper class, arguments, compiler errors and runtime exceptions. Actual browser execution must be tested separately.
