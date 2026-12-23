import { nailsWhatsApp } from "@/data/anvera-nails";

type PolicyContent = { title: string; sections: [string, string][] };
export const policies: Record<string, PolicyContent> = {
  "privacy-policy": {
    title: "Privacy policy",
    sections: [
      ["Custom designs", "When you request a custom set, we store your design and optional outfit photos, name, phone number and notes. Our staff use them to plan your design, prepare a quote and contact you by phone or WhatsApp. These photos are private and we do not publish them. Share only images you have permission to use. To request deletion, contact us with your reference number."],
      ["Product reviews", "Reviews submitted through your account are checked against delivered orders. We also publish feedback shared directly with the shop with permission. We display the rating, comment and publication date. Your account details stay private. Please leave personal details out of your comment."],
      ["What we collect", "When you register, we store your name, email and secure hashes of your password and recovery code. When you order, we collect the recipient’s name, mobile number, delivery address, selected items and any delivery instructions. We keep order, payment status, shipment and support records so we can fulfil and resolve your requests."],
      ["How we use your information", "We use this information to sign you in, process purchases, arrange deliveries, answer questions, investigate problems and prevent misuse. The delivery address on each order is kept with that order. Saving a separate address for future checkouts is optional."],
      ["Cookies and local storage", "An essential session cookie keeps you signed in for up to 30 days. We store bag contents and a checkout reference in your browser so that you can return to checkout and retry a submission. We use short-lived hashed identifiers to limit repeated login attempts."],
      ["Online payments", "When you choose Razorpay, we share your order reference, amount, name, mobile number and email address with Razorpay for checkout. We store payment and refund references, amounts and verification status. We do not collect your card number, CVV, bank password or UPI PIN."],
      ["Who receives information", "Vercel hosts this shop and Neon stores its account and order records. We give delivery partners the details they need to deliver your parcel. If you choose WhatsApp, the order reference and selected items appear in a message that you can review before sending. Payment providers handle payment credentials directly. We do not sell personal information."],
      ["Your choices and retention", "You can edit or remove your saved address from My account. Contact us to request access, correction, deletion, withdrawal of consent or help with a privacy concern. We may verify your identity first. We retain records for as long as needed for account services, fulfilment, disputes and applicable accounting or legal obligations."],
    ],
  },
  "terms-and-conditions": {
    title: "Terms and conditions",
    sections: [
      ["Custom nail requests", "Sending a design is a request for a quote. Our team will confirm what can be made, the final price, sizing, payment and delivery timing with you before work begins. Collection prices and delivery estimates apply to catalogue sets."],
      ["Using this shop", "These terms cover orders for Anvéra Nails press-on nail sets. You must be legally able to enter a purchase agreement or have a parent or guardian place the order. Use accurate contact and delivery details and keep your sign-in information and recovery code private."],
      ["Products and prices", "Prices are in Indian rupees per set. The photographs show the design and styling. Lighting and screen settings can affect colour. Ask us about fit and sizing before ordering. Customers can review sets after delivery. Each account contributes one rating per design."],
      ["Placing an order", "Check your sets, quantities, address and total before paying. Your checkout reference lets you resume an unpaid purchase. We confirm your order after verifying payment. If we cannot fulfil a paid order, we will arrange a refund."],
      ["Launch offers", "Use ANVERA5 at checkout for 5% off one catalogue set on your first order per account. Starting payment reserves that offer for the order. Resume it from Track order. Two sets get 10% off automatically and three or more get 20% off automatically. We apply one offer to the listed prices, rounding the discount to the nearest rupee. Custom quotes are separate."],
      ["Payment and delivery", "An order request alone does not charge you. Follow the payment instructions shown at checkout. Where Razorpay is available, we show the total including shipping before payment. We confirm payment after verifying receipt. If your bank shows a debit but the order is pending, check Track order or contact us before trying again. Delivery estimates start after order confirmation. Tell us promptly if your delivery details change."],
      ["Cancellations and disputes", "Our shipping and refund policies describe delivery, cancellation and resolution options. Contact us with your order number if something goes wrong. These terms are subject to applicable Indian law and preserve your statutory consumer rights."],
    ],
  },
  "refund-policy": {
    title: "Refunds and cancellations",
    sections: [
      ["Before dispatch", "Open Request a refund, select your order and choose Cancel before dispatch. Send the request as soon as possible. We will check whether it has shipped and confirm the outcome. An unpaid cancellation requires no payment reversal."],
      ["Damaged, incorrect or missing items", "If your set arrives damaged, defective, incomplete or different from your order, report it as soon as possible. Keep the packaging and any photos that may help us review the issue. If the parcel is late or missing, choose Delivery issue so we can check with the courier."],
      ["Returns and replacements", "Contact us before sending an item back. We will provide instructions, including the return address and any applicable costs, and discuss a replacement or refund as appropriate. For a change of mind, please leave the set unused and sealed while we review your request. Your rights for faulty or misdescribed goods are unaffected."],
      ["Refund processing", "We review each request and post the outcome on your order. If approved, we confirm the amount and initiate the refund through the original payment method wherever possible. Your bank or payment provider determines when the credit appears. Contact us for the refund reference or an update if the credit is missing."],
    ],
  },
  "shipping-policy": {
    title: "Shipping and delivery",
    sections: [
      ["Delivery within India", "Standard shipping within India is included in the listed price of catalogue sets. Enter your full address, six-digit PIN code and a mobile number the courier can reach. We quote custom designs separately."],
      ["When to expect your order", "Estimated delivery is 7–10 days after order confirmation. Remote destinations, holidays and courier disruptions may affect delivery. Please contact us before dispatch if you need to correct the address."],
      ["Tracking your parcel", "Sign in and select your order on the tracking page. Once dispatched, the courier name and tracking number will appear there. If your parcel is delayed, damaged or marked delivered but missing, contact us with the order number."],
    ],
  },
  contact: {
    title: "Contact us",
    sections: [
      ["Anvéra Nails customer care", "For help with a set, sizing or delivery, call or message us on WhatsApp. For an existing purchase, include your order number and a short description of the issue."],
      ["Complaints and privacy requests", "Use the same contact details for complaints, privacy questions and account requests. For an order issue you can also submit a request through your account. Please keep passwords, recovery codes and payment PINs private."],
    ],
  },
};

export function Policy({ section }: { section: string }) {
  const policy = policies[section];
  return <div className="policy-layout">
    <article className="stack">
      <p className="kicker">Anvéra Nails · Customer care</p>
      <h1>{policy.title}</h1>
      {section === "refund-policy" && <a href="/refund" className="action">Request a refund or cancellation</a>}
      {section === "shipping-policy" && <a href="/tracking" className="action">Track your order</a>}
      {policy.sections.map(([title, text]) => <section key={title}><h2>{title}</h2><p>{text}</p></section>)}
    </article>
    <aside className="panel stack tinted">
      <h2>Need a hand?</h2>
      <a href="tel:+919026911312">+91 90269 11312</a>
      <a className="action" href={nailsWhatsApp} target="_blank" rel="noreferrer">Chat on WhatsApp ↗</a>
      <hr /><a href="/tracking">Track order</a><a href="/refund">Refunds and cancellations</a>
    </aside>
  </div>;
}
