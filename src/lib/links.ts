import android from "@/android.json";

export const REPO = "https://github.com/RafaelQuadros1/mcserver";
const LATEST = `${REPO}/releases/latest/download`;
export const DOWNLOAD = `${LATEST}/MCServer-setup.exe`;
export const FRIEND = {
  windows: `${LATEST}/MC-Friend-setup.exe`,
  linux: `${LATEST}/MC-Friend.AppImage`,
  // Goes out by hand, after the others, so the last version may not have it yet.
  android: `${REPO}/releases/download/v${android.version}/MC-Friend.apk`,
};
