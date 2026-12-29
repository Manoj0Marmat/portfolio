import "@angular/compiler";
import {
  Component,
  signal,
  computed,
  provideZonelessChangeDetection,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { bootstrapApplication } from "@angular/platform-browser";
import * as rx from "rxjs";
const status = document.getElementById("status");
function fail(e) {
  status.textContent = String(e?.message || e);
}
window.addEventListener("error", (e) => fail(e.error));
window.addEventListener("unhandledrejection", (e) => fail(e.reason));
try {
  const { template, body } = JSON.parse(
    document.getElementById("snippet").textContent,
  );
  const Preview = new Function(
    "signal",
    "computed",
    "rx",
    "return class Preview {" + body + "}",
  )(signal, computed, rx);
  Component({
    selector: "dq-preview",
    standalone: true,
    imports: [CommonModule],
    template,
  })(Preview);
  bootstrapApplication(Preview, {
    providers: [provideZonelessChangeDetection()],
  }).catch(fail);
} catch (e) {
  fail(e);
}
