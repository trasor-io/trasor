const testimonials = [
  {
    quote: "Trasor.io gave us a fast path toward SOC2 readiness for our AI agent platform.",
    author: "Sarah Chen",
    role: "CTO",
    avatar: "SC"
  },
  {
    quote: "The immutable logs helped us debug a critical issue in our agent workflow. Invaluable.",
    author: "Michael Torres",
    role: "Lead Engineer",
    avatar: "MT"
  },
  {
    quote: "Finally, a solution that understands what AI developers need. Clean API, great docs, just works.",
    author: "Alex Kim",
    role: "Founder",
    avatar: "AK"
  }
];

export default function TestimonialsSection() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-semibold text-neutral-900 mb-4">
            Trusted by Early Adopters
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-neutral-50 p-6 rounded-lg">
              <p className="text-neutral-700 mb-6 italic">
                "{testimonial.quote}"
              </p>
              <div className="flex items-center">
                <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center mr-3">
                  <span className="text-sm font-semibold text-primary">
                    {testimonial.avatar}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-neutral-900">
                    {testimonial.author}
                  </p>
                  <p className="text-sm text-neutral-600">
                    {testimonial.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}