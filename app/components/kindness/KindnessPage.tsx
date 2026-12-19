const finalists = ["More Hacks Less Yachts", "Fable and Astra", "The Silk Road Squad"];

export default function KindnessPage() {
  return (
    <main id="main" className="rk-page rk-recap">
      <div>
        <img className="rk-recap-logo" src="/kindness/wordmark.webp" width="1400" height="609" alt="Hacks of Kindness" />
        <p className="rk-recap-date">4–5 December 2026</p>
        <h1>Thank you!</h1>
        <p>
          To all our participants, volunteers, mentors, judges and partners in Sydney, Melbourne and online,
          thank you for spending your weekend building tools for organisations doing good in our communities.
        </p>
        <section aria-labelledby="finalists">
          <img src="/kindness/roo-bust-192.webp" width="192" height="192" alt="" />
          <h2 id="finalists">The finalists</h2>
          <ul>
            {finalists.map((team) => (
              <li key={team}>{team}</li>
            ))}
          </ul>
        </section>
        <p className="rk-recap-pitches">
          <a href="https://youtu.be/foA3Iio0Uzs?t=6965">Watch the finalist pitches at AI Engineer Sydney</a>
          <br />
          The video starts at Dr Sam’s introduction.
        </p>
        <a href="/">← Back to MLAI</a>
      </div>
    </main>
  );
}
