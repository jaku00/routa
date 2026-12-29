#!/usr/bin/env python3
"""Builds dist/index.html, one self-contained file, from src/. No dependencies."""
import base64, json, pathlib
R = pathlib.Path(__file__).parent; src = R / "src"
sol = json.loads((R / "tools/solutions.json").read_text())
read = lambda n: (src / n).read_text(encoding="utf-8")
game = (read("game.js").replace("/*PAR*/[]", json.dumps([len(sol[str(i)]) for i in range(len(sol))]))
        .replace("/*DEMO*/''", json.dumps(sol["11"])))
font = base64.b64encode((src / "unbounded-800.woff2").read_bytes()).decode()
out = (read("shell.html").replace("/*FONT*/", font).replace("/*SIM*/", read("sim.js"))
       .replace("/*LANG*/", read("lang.js")).replace("/*GAME*/", game))
(R / "dist").mkdir(exist_ok=True); (R / "dist/index.html").write_text(out, encoding="utf-8")
print("dist/index.html", len(out) // 1024, "kB")
