import { PixelIcon, type IconName } from "@pixelitup/react";
import { Glyph } from "./Glyph";

const i = (name: string) => ({ name, kind: "icon" as const });
const b = (name: string) => ({ name, kind: "brand" as const });

/** Icon on a solid (dark) button: one colour, the button's text colour, like a real app would do it. */
const Solid = ({ name, size = 16 }: { name: IconName; size?: number }) => <PixelIcon name={name} size={size} color="currentColor" />;

/**
 * "Looks right in real UI": the icons inside made-up app screens, at the sizes apps use.
 * The mocks are pictures, not controls (aria-hidden, nothing focusable); hovering a row or button plays its icon (pxu-group).
 */
export function RealUI() {
  return (
    <section className="real">
      <div className="sec-head">
        <h2>looks right in real UI</h2>
        <p>The same icons at 16, 24 and 64 px, next to real text. Hover a button or a row and its icon moves.</p>
      </div>

      <div className="real-grid">
        <figure className="rc rc-app">
          <div className="m-app" aria-hidden="true">
            <div className="m-chrome">
              <i />
              <i />
              <i />
            </div>
            <div className="m-body">
              <div className="m-side">
                <span className="m-brand">
                  <Glyph entry={i("rocket")} size={24} /> launchpad
                </span>
                <span className="m-nav on pxu-group">
                  <Glyph entry={i("home")} size={16} /> Home
                </span>
                <span className="m-nav pxu-group">
                  <Glyph entry={i("inbox")} size={16} /> Inbox <b className="m-count">3</b>
                </span>
                <span className="m-nav pxu-group">
                  <Glyph entry={i("calendar")} size={16} /> Calendar
                </span>
                <span className="m-nav pxu-group">
                  <Glyph entry={i("users")} size={16} /> Team
                </span>
                <span className="m-nav pxu-group">
                  <Glyph entry={i("bar-chart")} size={16} /> Reports
                </span>
                <span className="m-nav m-nav-last pxu-group">
                  <Glyph entry={i("settings")} size={16} /> Settings
                </span>
              </div>
              <div className="m-main">
                <div className="m-top">
                  <span className="m-search">
                    <Glyph entry={i("search")} size={16} /> Search files <kbd>⌘K</kbd>
                  </span>
                  <span className="m-ibtn pxu-group">
                    <Glyph entry={i("bell")} size={16} />
                    <i className="m-dot" />
                  </span>
                  <span className="m-ibtn pxu-group">
                    <Glyph entry={i("user-circle")} size={16} />
                  </span>
                </div>
                <div className="m-head">
                  <b>Files</b>
                  <span className="m-btn solid pxu-group">
                    <Solid name="upload" /> Upload
                  </span>
                </div>
                <ul className="m-rows">
                  <li className="pxu-group">
                    <Glyph entry={i("folder")} size={24} />
                    <span>Brand assets</span>
                    <small>12 files</small>
                    <Glyph entry={i("more-horizontal")} size={16} />
                  </li>
                  <li className="pxu-group">
                    <Glyph entry={i("file-text")} size={24} />
                    <span>launch-notes.md</span>
                    <small>2 KB</small>
                    <Glyph entry={i("more-horizontal")} size={16} />
                  </li>
                  <li className="pxu-group">
                    <Glyph entry={i("image")} size={24} />
                    <span>hero.png</span>
                    <small>840 KB</small>
                    <Glyph entry={i("more-horizontal")} size={16} />
                  </li>
                  <li className="pxu-group">
                    <Glyph entry={i("music")} size={24} />
                    <span>intro.mp3</span>
                    <small>3.1 MB</small>
                    <Glyph entry={i("more-horizontal")} size={16} />
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <figcaption>dashboard · 16 and 24 px</figcaption>
        </figure>

        <figure className="rc rc-phone">
          <div className="m-phone" aria-hidden="true">
            <div className="m-screen">
              <b className="m-day">Today</b>
              <span className="m-plan pxu-group">
                <Glyph entry={i("dog")} size={24} />
                <span>
                  Walk Luna<small>7:00</small>
                </span>
              </span>
              <span className="m-plan pxu-group">
                <Glyph entry={i("coffee")} size={24} />
                <span>
                  Coffee with Sam<small>9:00</small>
                </span>
              </span>
              <span className="m-plan pxu-group">
                <Glyph entry={i("dumbbell")} size={24} />
                <span>
                  Gym<small>18:30</small>
                </span>
              </span>
              <span className="m-plan pxu-group">
                <Glyph entry={i("pizza")} size={24} />
                <span>
                  Pizza night<small>20:00</small>
                </span>
              </span>
            </div>
            <div className="m-tabs">
              {(
                [
                  ["home", "Home"],
                  ["search", "Search"],
                  ["plus-circle", "New"],
                  ["heart", "Saved"],
                  ["user", "You"],
                ] as const
              ).map(([name, label], n) => (
                <span key={name} className={`m-tab pxu-group${n === 0 ? " on" : ""}`}>
                  <Glyph entry={i(name)} size={24} />
                  {label}
                </span>
              ))}
            </div>
          </div>
          <figcaption>tab bar · 24 px</figcaption>
        </figure>

        <figure className="rc rc-btns">
          <div className="m-btns" aria-hidden="true">
            <div className="m-line">
              <span className="m-btn solid pxu-group">
                <Solid name="upload" /> Upload
              </span>
              <span className="m-btn pxu-group">
                <Glyph entry={i("share")} size={16} /> Share
              </span>
              <span className="m-btn m-danger pxu-group">
                <Glyph entry={i("trash")} size={16} /> Delete
              </span>
            </div>
            <div className="m-line">
              {(["heart", "bookmark", "copy", "download", "more-vertical"] as const).map((name) => (
                <span key={name} className="m-ibtn m-ibtn-box pxu-group">
                  <Glyph entry={i(name)} size={16} />
                </span>
              ))}
            </div>
            <span className="m-btn m-wide pxu-group">
              <Glyph entry={b("github")} size={16} /> Continue with GitHub
            </span>
            <span className="m-btn m-wide pxu-group">
              <Glyph entry={b("google")} size={16} /> Continue with Google
            </span>
          </div>
          <figcaption>buttons · 16 px</figcaption>
        </figure>

        <figure className="rc rc-toasts">
          <div className="m-toasts" aria-hidden="true">
            <span className="m-toast pxu-group">
              <Glyph entry={i("check-circle")} size={24} />
              <span>
                <b>Saved</b>
                <small>Your changes are live.</small>
              </span>
              <Glyph entry={i("close")} size={16} />
            </span>
            <span className="m-toast pxu-group">
              <Glyph entry={i("warning")} size={24} />
              <span>
                <b>Card expires soon</b>
                <small>Update it before Friday.</small>
              </span>
              <Glyph entry={i("close")} size={16} />
            </span>
            <span className="m-toast pxu-group">
              <Glyph entry={i("party-popper")} size={24} />
              <span>
                <b>100 stars</b>
                <small>Your repo just hit a milestone.</small>
              </span>
              <Glyph entry={i("close")} size={16} />
            </span>
          </div>
          <figcaption>toasts · 24 px</figcaption>
        </figure>

        <figure className="rc rc-empty">
          <div className="m-empty pxu-group" aria-hidden="true">
            <Glyph entry={i("ghost")} size={64} />
            <b>No messages yet</b>
            <small>When someone writes to you, it shows up here.</small>
            <span className="m-btn solid">
              <Solid name="plus" /> New message
            </span>
          </div>
          <figcaption>empty state · 64 px</figcaption>
        </figure>

        <figure className="rc rc-editor">
          <div className="m-editor" aria-hidden="true">
            <div className="m-tools">
              {(["bold", "italic", "underline", "|", "list", "list-ordered", "|", "link", "image", "code"] as const).map((name, n) =>
                name === "|" ? (
                  <i key={n} className="m-sep" />
                ) : (
                  <span key={name} className={`m-tool pxu-group${name === "bold" ? " on" : ""}`}>
                    <Glyph entry={i(name)} size={16} />
                  </span>
                ),
              )}
            </div>
            <p className="m-text">
              Release notes for <b>v0.2</b>: 40 new icons, smaller CSS, and the owl finally blinks on time.
            </p>
            <div className="m-compose">
              <span className="m-ibtn pxu-group">
                <Glyph entry={i("paperclip")} size={16} />
              </span>
              <span className="m-ibtn pxu-group">
                <Glyph entry={i("smile")} size={16} />
              </span>
              <span className="m-ibtn pxu-group">
                <Glyph entry={i("mic")} size={16} />
              </span>
              <span className="m-btn solid pxu-group">
                Send <Solid name="send" />
              </span>
            </div>
          </div>
          <figcaption>editor toolbar · 16 px</figcaption>
        </figure>
      </div>
    </section>
  );
}
