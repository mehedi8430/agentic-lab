const brandValues = [
  {
    icon: "🚚",
    title: "Complimentary Shipping",
    description:
      "On all orders over $500. Returns within 30 days. No questions asked.",
  },
  {
    icon: "🔒",
    title: "Secure Payments",
    description:
      "Encrypted checkout with multiple payment options. Your data is protected.",
  },
  {
    icon: "🎁",
    title: "Gift Wrapping",
    description:
      "Complimentary luxury gift packaging on request. Make your gift unforgettable.",
  },
  {
    icon: "💎",
    title: "Lifetime Care",
    description:
      "Complimentary repairs and restoration services. We look after your pieces forever.",
  },
];

export function BrandValues() {
  return (
    <section className="section bg-cream-dark border-y border-border">
      <div className="container container--xl">
        <div className="grid grid--2 lg:grid--4 gap-8 lg:gap-12 text-center">
          {brandValues.map((value) => (
            <div
              key={value.title}
              className="p-6 lg:p-8 border-t border-b border-border opacity-80 group:hover:opacity-100 transition-opacity"
            >
              <div className="text-5xl mb-4">{value.icon}</div>
              <h4 className="heading-5 mb-3">{value.title}</h4>
              <p className="body-sm text-taupe leading-relaxed">
                {value.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
