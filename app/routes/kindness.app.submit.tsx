import { redirect } from "react-router";

/** Video submission was replaced by live Zoom pitches; keep old links working. */
export function loader() {
  return redirect("/kindness/app/pitch");
}
