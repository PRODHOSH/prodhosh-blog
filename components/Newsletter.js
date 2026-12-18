import { useState } from "react";
import { NEWSLETTER } from "../lib/site";
import styles from "./Newsletter.module.css";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Email signup. It posts straight to the Google Form behind the list, so the reader never leaves the page.
 * (no-cors: the browser can send the form but not read Google's reply, so success means "sent".)
 */
export default function Newsletter({ variant = "card", title = "Get new posts in your inbox", note = "One email when something new is published. No spam, unsubscribe anytime." }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle"); // idle | sending | done | error

  async function submit(e) {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL.test(value)) return setState("invalid");
    setState("sending");
    try {
      await fetch(NEWSLETTER.action, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ [NEWSLETTER.emailField]: value }),
      });
      setState("done");
      setEmail("");
    } catch {
      setState("error");
    }
  }

  return (
    <section className={`${styles.box} ${variant === "wide" ? styles.wide : ""}`} aria-labelledby={`nl-${variant}`}>
      <div className={styles.copy}>
        <h2 id={`nl-${variant}`} className={styles.title}>
          {title}
        </h2>
        <p className={styles.note}>{note}</p>
      </div>
      {state === "done" ? (
        <p className={styles.done} role="status">
          <span aria-hidden="true">✓</span> You&apos;re on the list. Thanks for subscribing!
        </p>
      ) : (
        <form className={styles.form} onSubmit={submit} noValidate>
          <input
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            aria-label="Email address"
            aria-invalid={state === "invalid"}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (state === "invalid" || state === "error") setState("idle");
            }}
            className={styles.input}
          />
          <button type="submit" className="main-button" disabled={state === "sending"}>
            {state === "sending" ? "Subscribing…" : "Subscribe"}
          </button>
          {state === "invalid" && (
            <p className={styles.err} role="alert">
              That email doesn&apos;t look right.
            </p>
          )}
          {state === "error" && (
            <p className={styles.err} role="alert">
              Couldn&apos;t send that. Check your connection and try again.
            </p>
          )}
        </form>
      )}
    </section>
  );
}
