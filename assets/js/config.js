/* TAJ COMMUNICATION — canonical shop identity */
window.SHOP = {
  name: "TAJ COMMUNICATION",
  tagline: "MOBILE • RECHARGE • SIM • PHONES",
  subline: "Your local telecom and digital services destination in Mirbazar. Compare Airtel and Jio offers, request services and get shop assistance.",
  since: "Your local telecom partner",
  logoText: "TAJ",
  phones: ["+91 77808 12646", "+91 97978 16686"],
  whatsapp: "917780812646",
  ownerWhatsApp: "919797816686",
  supportWhatsApp: "917780812646",
  whatsapp2: "",
  email: "",
  alternateEmail: "",
  website: "",
  address: { line1: "Mirbazar", line2: "", city: "Mirbazar", state: "Jammu and Kashmir", pincode: "", country: "India", landmark: "" },
  mapQuery: "Mirbazar, Jammu and Kashmir, India",
  mapDirectionsUrl: "https://www.google.com/maps/search/?api=1&query=Mirbazar%2C%20Jammu%20and%20Kashmir%2C%20India",
  timings: [],
  openStatusNote: "Contact the shop for current availability",
  gstin: "", licence: "", established: "", upiId: "",
  bank: { name: "", branch: "", accountName: "", accountNo: "", ifsc: "" },
  owner: { name: "TAJ COMMUNICATION", role: "Shop owner", phone: "+91 97978 16686" },
  supportEmail: "",
  social: { facebook: "", instagram: "", youtube: "" },
  highlights: [
    { label: "Major mobile operators", note: "Airtel • Jio only" },
    { label: "Local shop assistance", note: "Mirbazar" },
    { label: "Order desk", note: "+91 77808 12646" },
    { label: "Shop owner", note: "+91 97978 16686" }
  ],
  policies: {
    sim: "New SIM, replacement and porting requests are enquiries only. Final issuance and activation require verification through the operator's authorised KYC process. Never send Aadhaar, OTPs or identity documents in ordinary WhatsApp messages.",
    recharge: "Recharge requests submitted to this demo are pending shop processing. A request is not a completed recharge until confirmed by the operator or an authorised recharge provider.",
    phone: "Product availability, final price, delivery and manufacturer warranty are confirmed by the shop before payment.",
    emi: "EMI availability and approval are subject to the finance provider's terms and verification.",
    exchange: "Exchange eligibility and value are confirmed by the shop after inspection.",
    refund: "Refund eligibility and timelines are confirmed by the shop and the applicable payment provider."
  },
  documents: {
    sim: ["Bring original, valid identity and address proof for the operator's authorised KYC process. Do not upload or WhatsApp identity documents here."],
    emi: ["Finance provider requirements will be explained through its authorised process."]
  },
  departments: [
    { name: "Admin / Order desk", phone: "+91 77808 12646", note: "Orders and website enquiries" },
    { name: "Shop owner", phone: "+91 97978 16686", note: "Shop owner and customer assistance" }
  ]
};

// V10 deployment safety switch: demo browser-only admin/accounts are disabled until a hosted auth backend is connected.
window.TAJ_PRODUCTION_MODE = true;
