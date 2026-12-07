export function Newsletter() {
  return (
    <section className="section bg-black text-white">
      <div className="container container--md text-center">
        <p className="overline text-gold mb-4">Stay Connected</p>
        <h2 className="heading-2 mb-6">Join the Atelier</h2>
        <p className="body-lg text-taupe mb-10 max-w-lg mx-auto">
          Receive exclusive access to new collections, private sales, and editorial content.
        </p>
        <form
          className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto"
          action="/newsletter"
          method="POST"
        >
          <label htmlFor="email" className="visually-hidden">
            Email address
          </label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="Enter your email"
            className="form-input bg-black-soft border-stone text-white placeholder-taupe flex-1"
            required
          />
          <button type="submit" className="btn btn--primary btn--lg whitespace-nowrap">
            Subscribe
          </button>
        </form>
        <p className="caption mt-6 text-stone">
          By subscribing, you agree to our <a href="/privacy" className="link link--underline link--gold">Privacy Policy</a>.
        </p>
      </div>
    </section>
  );
}
