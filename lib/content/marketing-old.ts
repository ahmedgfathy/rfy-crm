import type { Locale } from "@/lib/i18n";

export type OldContent = typeof marketingOldEn;

export const marketingOldEn = {
  "brand": {
    "name": "RFY Logistics",
    "tagline": "Freight forwarding & customs clearance"
  },
  "nav": {
    "home": "Home",
    "about": "About us",
    "services": "Services",
    "tracking": "Track shipment",
    "quote": "Request a quote",
    "contact": "Contact",
    "careers": "Careers",
    "faq": "FAQ",
    "menu": "Menu",
    "close": "Close",
    "admin": "Admin",
    "employeeLogin": "Employee login"
  },
  "announce": {
    "text": "Importing into Egypt? ACI pre-registration, customs clearance and delivery handled as one service.",
    "cta": "Talk to a specialist"
  },
  "actions": {
    "quote": "Request a quote",
    "explore": "Explore our services",
    "contact": "Talk to operations",
    "readMore": "Read more",
    "learnMore": "Learn more",
    "track": "Track",
    "submit": "Send request",
    "sending": "Sending…",
    "back": "Back",
    "next": "Continue",
    "close": "Close",
    "retry": "Try again",
    "viewAll": "View all services",
    "cancel": "Cancel",
    "save": "Save changes",
    "saving": "Saving…",
    "search": "Search",
    "searching": "Searching…",
    "email": "Email us",
    "call": "Call us",
    "whatsapp": "WhatsApp",
    "download": "Download"
  },
  "states": {
    "loading": "Loading…",
    "error": "Something went wrong",
    "errorBody": "The information could not be loaded right now. Please try again.",
    "empty": "Nothing here yet",
    "notFoundTitle": "Page not found",
    "notFoundBody": "The page you are looking for has moved or no longer exists.",
    "backHome": "Back to homepage",
    "noResults": "No results match your search.",
    "demoLabel": "Demonstration data",
    "demoTitle": "This is a demonstration record",
    "demoBody": "The shipment below comes from the seeded example dataset used to show how tracking works. It is not a real customer shipment."
  },
  "status": {
    "BOOKED": "Booked",
    "ORIGIN_PICKUP": "Picked up at origin",
    "DEPARTED_ORIGIN": "Departed origin",
    "IN_TRANSIT": "In transit",
    "CUSTOMS_CLEARANCE": "Customs clearance",
    "OUT_FOR_DELIVERY": "Out for delivery",
    "DELIVERED": "Delivered",
    "DELAYED": "Delayed",
    "CANCELLED": "Cancelled"
  },
  "mode": {
    "SEA": "Sea freight",
    "AIR": "Air freight",
    "ROAD": "Road freight",
    "RAIL": "Rail freight",
    "MULTIMODAL": "Multimodal"
  },
  "hero": {
    "eyebrow": "Egyptian freight forwarder · Import & export",
    "titleLead": "Global freight.",
    "titleAccent": "Egyptian execution.",
    "description": "Sea, air and road freight, customs clearance and inland haulage — coordinated by one accountable team from your supplier’s door to final delivery.",
    "points": [
      "FCL, LCL, air cargo and cross-border trucking",
      "ACI / Nafeza clearance at every Egyptian gateway",
      "One reference number, one coordinator, full visibility"
    ],
    "imageAlt": "Container terminal at dusk with a berthed vessel and gantry cranes",
    "panelTitle": "Already shipping with us?",
    "panelSub": "Enter your tracking number to see the latest recorded milestone.",
    "scroll": "Scroll to explore"
  },
  "home": {
    "services": {
      "eyebrow": "Capabilities",
      "title": "Services that fit together",
      "description": "Use one service, or hand us the whole move. Everything below is coordinated by our own team and a vetted partner network."
    },
    "why": {
      "eyebrow": "Why RFY",
      "title": "A forwarder is judged on what happens when something changes",
      "description": "Rates are easy to compare. What clients remember is whether the clearance was ready, the truck was at the gate, and the phone was answered.",
      "items": [
        {
          "title": "One accountable team",
          "body": "A single file, a single reference and a named coordinator who owns your shipment from booking to delivery — not a call centre."
        },
        {
          "title": "Clearance expertise",
          "body": "Duties and taxes estimated before you commit, entries prepared before the vessel arrives, inspections coordinated without guesswork."
        },
        {
          "title": "Cost discipline",
          "body": "Detention, demurrage and re-handling are planned out of the schedule, not discovered on the final invoice."
        },
        {
          "title": "Straight information",
          "body": "If a sailing slips, a rate changes or an inspection is called, you hear it from us first — with the options."
        }
      ]
    },
    "coverage": {
      "eyebrow": "Operational footprint",
      "title": "Every Egyptian gateway, connected to the world",
      "description": "Cargo enters and leaves Egypt through eight gateways. We operate at all of them, and coordinate the overseas leg through an agent network on the main trade lanes.",
      "portsLabel": "Egyptian gateways",
      "modes": [
        {
          "label": "Mediterranean",
          "detail": "Alexandria · El Dekheila · Damietta · Port Said"
        },
        {
          "label": "Red Sea",
          "detail": "Sokhna · Adabiya · Safaga"
        },
        {
          "label": "Air",
          "detail": "Cairo International · Alexandria"
        },
        {
          "label": "Land",
          "detail": "Libya · Sudan · Gulf corridors"
        }
      ],
      "mapCaption": "Indicative trade lanes and gateways. Not a map of owned offices or assets."
    },
    "industries": {
      "eyebrow": "Industries",
      "title": "Cargo we handle every week",
      "description": "Different sectors fail in different ways. We plan clearance and transport around yours.",
      "items": [
        "Manufacturing & industrial inputs",
        "FMCG & retail distribution",
        "Automotive & spare parts",
        "Chemicals & plastics",
        "Agriculture & food",
        "Machinery & project equipment"
      ]
    },
    "process": {
      "eyebrow": "How we work",
      "title": "Four steps, no surprises",
      "description": "The same sequence on every shipment, so nothing depends on someone remembering.",
      "steps": [
        {
          "title": "Brief",
          "body": "You send the cargo details: origin, destination, volume, timing and any compliance constraints."
        },
        {
          "title": "Route & quote",
          "body": "We propose the routing, transit time and a written quotation with the cost drivers itemised."
        },
        {
          "title": "Book & document",
          "body": "Space is confirmed, documents are prepared and checked before cargo moves."
        },
        {
          "title": "Clear, deliver, report",
          "body": "We clear customs, deliver to the final point and report each milestone as it happens."
        }
      ]
    },
    "cta": {
      "eyebrow": "Next step",
      "title": "Tell us what needs to move.",
      "description": "Send the shipment details and we will come back with a routing plan, a transit estimate and a written quotation.",
      "primary": "Request a quote",
      "secondary": "Talk to operations"
    }
  },
  "about": {
    "eyebrow": "About us",
    "title": "A freight forwarder built around the Egyptian leg",
    "lede": "RFY Logistics is an Egyptian freight forwarding and customs clearance company. We do not own ships or warehouses — we own the coordination, the documentation and the accountability for your cargo.",
    "story": {
      "title": "Who we are",
      "p1": "We were set up by freight people who spent years watching shipments succeed or fail on the details: a missing certificate, a booking made against the wrong sailing, a container that arrived before the entry was lodged.",
      "p2": "Our answer is a small, senior team that handles the whole file — the international leg, the Egyptian leg and the paperwork in between — and tells clients the truth early, while there is still time to act."
    },
    "mission": {
      "title": "Mission",
      "body": "To move Egyptian import and export cargo with the certainty that comes from preparation: correct documents, realistic transit times and a named person who answers."
    },
    "vision": {
      "title": "Vision",
      "body": "To be the freight partner Egyptian manufacturers and traders recommend without hesitation — measured on repeat business, not on ad spend."
    },
    "values": {
      "title": "Values",
      "items": [
        {
          "title": "Preparation over reaction",
          "body": "We would rather spend an extra hour on documents than a week on damage control."
        },
        {
          "title": "Plain answers",
          "body": "Real transit times, real constraints, real costs — including the ones that are inconvenient."
        },
        {
          "title": "One file, one owner",
          "body": "Every shipment has a named coordinator who knows it end to end."
        },
        {
          "title": "Respect for the cargo",
          "body": "Other people’s goods and deadlines are treated as if they were our own."
        }
      ]
    },
    "capabilities": {
      "title": "Operational capabilities",
      "intro": "What we can deliver today, stated precisely — no inflated network claims.",
      "items": [
        {
          "title": "Modes",
          "body": "FCL, LCL, air cargo, cross-border and domestic road freight, project cargo."
        },
        {
          "title": "Clearance",
          "body": "Import and export entries at all Egyptian sea ports, dry ports and Cairo Airport."
        },
        {
          "title": "Documentation",
          "body": "ACI / Nafeza pre-registration, certificates of origin, legalisation, inspection support."
        },
        {
          "title": "Inland",
          "body": "Port-to-door container haulage and nationwide distribution through partner carriers."
        },
        {
          "title": "Storage",
          "body": "Short-term storage and packing at vetted partner facilities near the ports — we do not operate own warehouses."
        },
        {
          "title": "Reporting",
          "body": "Milestone updates per shipment and a monthly summary of open files on request."
        }
      ]
    },
    "leadership": {
      "title": "Leadership",
      "body": "The company is led by its operations and customs leadership, with commercial oversight from the managing director. Team profiles and photographs are added once the client supplies approved biographies.",
      "note": "Placeholder section: no names or credentials are invented."
    },
    "memberships": {
      "title": "Memberships & compliance",
      "body": "We work with licensed customs brokers and regulated carriers. Association memberships and certification numbers will be published here once verified documentation is provided by the client.",
      "note": "Nothing is claimed that has not been evidenced."
    }
  },
  "servicesPage": {
    "eyebrow": "Services",
    "title": "Freight services built around your shipment",
    "description": "Sea, air, road, clearance and documentation delivered as one coordinated file — or as a single service when that is all you need.",
    "included": "What is included",
    "notFound": "Service not found"
  },
  "serviceDetail": {
    "pathwayTitle": "How this service runs",
    "pathwayNote": "The same operating sequence applies to every booking we accept.",
    "related": "Related services",
    "ctaTitle": "Need this quoted?",
    "ctaBody": "Send the shipment details and we will return a routing plan, a transit estimate and a written quotation."
  },
  "quotePage": {
    "eyebrow": "Request a quote",
    "title": "Tell us about the shipment",
    "description": "The more detail you give, the more accurate the quotation. Standard routings are answered within one business day.",
    "asideTitle": "What happens next",
    "aside": [
      "An operations coordinator reviews your shipment details personally.",
      "You receive a written quotation with the cost drivers itemised.",
      "Duties and taxes are estimated up front for imports.",
      "Your documents stay private and are never shared with third parties."
    ],
    "steps": [
      "Your details",
      "The shipment",
      "Requirements"
    ],
    "form": {
      "contactTitle": "Contact details",
      "cargoTitle": "Cargo details",
      "routeTitle": "Route",
      "extraTitle": "Requirements & attachments",
      "fullName": "Full name",
      "companyName": "Company name",
      "email": "Email address",
      "phone": "Phone number",
      "originCountry": "Origin country",
      "originCity": "Origin city / port",
      "destinationCountry": "Destination country",
      "destinationCity": "Destination city / port",
      "shipmentType": "Shipment type",
      "freightMode": "Freight mode",
      "cargoDescription": "Cargo description",
      "cargoWeightKg": "Gross weight (kg)",
      "cargoVolumeCbm": "Volume (CBM)",
      "packageCount": "Number of packages",
      "containerType": "Container type",
      "incoterms": "Incoterms",
      "expectedShipDate": "Expected shipping date",
      "additionalNotes": "Additional requirements",
      "attachments": "Attach documents",
      "attachmentsHelp": "Optional. Up to 3 files (PDF, DOCX, XLSX, PNG, JPG) — max 8 MB each.",
      "consent": "I agree that RFY Logistics may use these details to prepare my quotation, in line with the privacy policy.",
      "select": "Select an option",
      "optional": "optional",
      "required": "Required",
      "review": "Review",
      "submit": "Send quote request",
      "submitting": "Sending your request…",
      "errors": {
        "required": "This field is required",
        "email": "Enter a valid email address",
        "phone": "Enter a valid phone number",
        "short": "Please add a little more detail",
        "number": "Enter a valid number",
        "consent": "Please accept the privacy notice to continue"
      },
      "successTitle": "Quote request received",
      "successBody": "An operations coordinator will review the shipment and reply by email within one business day.",
      "successReference": "Your reference",
      "successNext": "Send another request",
      "responseTime": "Typical response: within one business day"
    }
  },
  "trackingPage": {
    "eyebrow": "Shipment tracking",
    "title": "Where is my cargo?",
    "description": "Enter the tracking number from your booking confirmation to see the milestones our operations team has recorded.",
    "label": "Tracking number",
    "placeholder": "e.g. DEMO-SEA-1001",
    "button": "Track shipment",
    "helpTitle": "Cannot find your number?",
    "helpBody": "Your tracking number is in the booking confirmation email. If you do not have it, our team can look it up for you.",
    "helpCta": "Contact operations",
    "demoHint": "Try the demonstration reference",
    "resultTitle": "Shipment summary",
    "reference": "Booking reference",
    "carrier": "Carrier",
    "vessel": "Vessel / flight",
    "container": "Container / equipment",
    "origin": "Origin",
    "destination": "Destination",
    "etd": "Estimated departure",
    "eta": "Estimated arrival",
    "delivered": "Delivered",
    "lastLocation": "Last recorded location",
    "lastUpdate": "Last updated",
    "pieces": "Packages",
    "weight": "Weight (kg)",
    "timeline": "Shipment timeline",
    "noEvents": "No milestones have been recorded yet.",
    "notFoundTitle": "No shipment found",
    "notFoundBody": "Check the number and try again, or contact our operations team and we will look it up for you.",
    "emptyTitle": "Track a shipment",
    "emptyBody": "Milestones appear here once you look up a tracking number.",
    "privacyNote": "Tracking data is shown only for the number you enter and is never cached by intermediaries."
  },
  "contactPage": {
    "eyebrow": "Contact",
    "title": "Talk to the operations team",
    "description": "Quotations, clearance questions, or an urgent shipment already in transit — reach the desk directly.",
    "formTitle": "Send a message",
    "formSub": "We reply during business hours, usually the same day.",
    "name": "Full name",
    "email": "Email address",
    "phone": "Phone number",
    "company": "Company",
    "subject": "Subject",
    "message": "Message",
    "submit": "Send message",
    "submitting": "Sending…",
    "successTitle": "Message sent",
    "successBody": "Thank you — your message is with the operations team. We will reply to the email address you provided.",
    "sendAnother": "Send another message",
    "detailsTitle": "Direct contact",
    "phoneLabel": "Phone",
    "emailLabel": "Email",
    "whatsappLabel": "WhatsApp",
    "hoursLabel": "Business hours",
    "officesTitle": "Where we work",
    "locationsNote": "Office addresses are placeholders until the client confirms them.",
    "mapTitle": "Find us",
    "mapNote": "An interactive map is enabled once the verified office location is supplied."
  },
  "careersPage": {
    "eyebrow": "Careers",
    "title": "Work on the operational side of trade",
    "description": "Freight forwarding is a craft: documentation, timing and nerve. If that appeals to you, we would like to hear from you.",
    "note": "We are not advertising specific vacancies at the moment. Speculative applications are reviewed and kept on file.",
    "openingsTitle": "Current openings",
    "openingsEmpty": "No vacancies are published right now.",
    "openingsEmptyBody": "Operations, customs and documentation roles appear here when we are hiring.",
    "applyTitle": "Send a speculative application",
    "applyBody": "Tell us what you do and what you would like to do next. One page is enough.",
    "position": "Position of interest",
    "experience": "Years of experience",
    "coverLetter": "About you",
    "cv": "Attach your CV",
    "cvHelp": "Optional. PDF or DOCX, max 8 MB.",
    "submit": "Send application",
    "submitting": "Sending…",
    "successTitle": "Application received",
    "successBody": "Thank you. Your application is with our team and we will contact you if there is a fit."
  },
  "faqPage": {
    "eyebrow": "FAQ",
    "title": "Questions we are asked most",
    "description": "If your question is not here, the operations desk will answer it directly.",
    "items": [
      {
        "q": "Do you own ships, containers or warehouses?",
        "a": "No. We are a freight forwarder and customs broker. We contract capacity from ocean and air carriers, use a vetted panel of truckers, and arrange storage at partner facilities when a shipment needs it. That keeps our capacity flexible and our advice independent."
      },
      {
        "q": "How quickly will I receive a quotation?",
        "a": "Standard routings are quoted within one business day. Oversized, dangerous goods or project shipments can take longer because rates and permits must be confirmed with the carrier first."
      },
      {
        "q": "Can you clear customs if you did not arrange the freight?",
        "a": "Yes. Customs clearance and inland haulage are available as standalone services, including for cargo booked through another forwarder or directly with a shipping line."
      },
      {
        "q": "What documents do you need to quote an import?",
        "a": "Commercial invoice, packing list and the HS codes if you have them. For a first estimate, the cargo description, weight, volume and origin are enough."
      },
      {
        "q": "Do you handle ACI / Nafeza pre-registration?",
        "a": "Yes. Advance cargo information filing is part of our import service, and we check the exporter’s registration status before cargo ships."
      },
      {
        "q": "Is shipment tracking real-time?",
        "a": "Tracking shows the milestones our operations team records, and can be connected to a carrier or visibility platform API. We do not display invented positions or estimated arrivals we cannot support."
      },
      {
        "q": "Which Incoterms do you work with?",
        "a": "All standard Incoterms 2020. Tell us the term in your quotation request and we will state exactly which costs are included."
      },
      {
        "q": "Do you insure cargo?",
        "a": "We arrange marine cargo insurance on request through licensed insurers. Cover is confirmed in writing before the shipment departs."
      }
    ]
  },
  "legal": {
    "privacy": {
      "title": "Privacy policy",
      "updated": "Last updated: November 2026",
      "intro": "This policy explains what RFY Logistics collects when you use this website, why we collect it, and the choices you have. It is a template that the client must review against applicable Egyptian data protection requirements before publication.",
      "sections": [
        {
          "h": "Information we collect",
          "p": [
            "When you request a quotation, contact us or apply for a role, we collect the details you submit: name, company, email address, phone number, shipment information and any documents you attach.",
            "We also record limited technical information such as the IP address of the submission for security and abuse prevention."
          ]
        },
        {
          "h": "How we use it",
          "p": [
            "We use your information to prepare quotations, arrange transport and clearance, answer your enquiry and keep records required by customs and tax authorities.",
            "We do not sell personal data, and we do not use it for advertising profiling."
          ]
        },
        {
          "h": "Who we share it with",
          "p": [
            "Only with parties required to complete your shipment: carriers, overseas agents, licensed customs brokers, truckers and insurers — and only the information they need.",
            "We may disclose information where we are legally required to do so."
          ]
        },
        {
          "h": "Retention and your rights",
          "p": [
            "Quotation and shipment records are retained as long as required by commercial and customs law. Documents you upload are stored privately and are not publicly accessible.",
            "You may ask us for a copy of your data, request correction, or ask us to delete information we are not legally required to keep."
          ]
        }
      ]
    },
    "terms": {
      "title": "Terms & conditions",
      "updated": "Last updated: November 2026",
      "intro": "These terms govern the use of this website. Freight services themselves are provided under our written quotation and the standard trading conditions of the carriers and agents involved. This template must be reviewed by the client’s legal adviser before publication.",
      "sections": [
        {
          "h": "Quotations",
          "p": [
            "Quotations are based on the information you supply and on rates, surcharges and schedules valid at the time of issue. They are subject to carrier space, currency and fuel surcharge adjustments until booking is confirmed in writing."
          ]
        },
        {
          "h": "Website content",
          "p": [
            "Service descriptions, transit times and operational information are provided in good faith and for general guidance. They do not constitute a guarantee of a specific transit time or outcome."
          ]
        },
        {
          "h": "Acceptable use",
          "p": [
            "You may not use this website to submit false shipment information, upload malicious files, or attempt to access areas of the system you are not authorised to use."
          ]
        },
        {
          "h": "Liability",
          "p": [
            "Liability for cargo is governed by the applicable international conventions, the carrier’s terms and any insurance in place — not by this website. Nothing here excludes liability that cannot be excluded by law."
          ]
        },
        {
          "h": "Governing law",
          "p": [
            "These terms are governed by the laws of the Arab Republic of Egypt, with the courts of Alexandria having jurisdiction."
          ]
        }
      ]
    }
  },
  "footer": {
    "blurb": "An Egyptian freight forwarder and customs broker handling sea, air and road freight, clearance and inland haulage — with one accountable team per file.",
    "servicesTitle": "Services",
    "companyTitle": "Company",
    "contactTitle": "Contact",
    "legalTitle": "Legal",
    "hours": "Business hours",
    "rights": "All rights reserved.",
    "placeholderNote": "Contact details and company information on this site are placeholders for demonstration purposes."
  },
  "notFound": {
    "eyebrow": "Error 404",
    "title": "This page has left the port",
    "body": "The link may be old, or the page may have moved. Let us get you back to solid ground.",
    "cta": "Back to homepage",
    "secondary": "Browse services"
  }
} as const;
export const marketingOldAr = {
  "brand": {
    "name": "RFY للخدمات اللوجستية",
    "tagline": "وكالة شحن وتخليص جمركي"
  },
  "nav": {
    "home": "الرئيسية",
    "about": "من نحن",
    "services": "الخدمات",
    "tracking": "تتبع الشحنة",
    "quote": "طلب عرض سعر",
    "contact": "اتصل بنا",
    "careers": "الوظائف",
    "faq": "الأسئلة الشائعة",
    "menu": "القائمة",
    "close": "إغلاق",
    "admin": "لوحة التحكم",
    "employeeLogin": "دخول الموظفين"
  },
  "announce": {
    "text": "تستورد من الخارج؟ نتولى التسجيل المسبق ACI والتخليص الجمركي والتوصيل كخدمة واحدة.",
    "cta": "تحدث مع مختص"
  },
  "actions": {
    "quote": "اطلب عرض سعر",
    "explore": "استكشف خدماتنا",
    "contact": "تحدث مع فريق العمليات",
    "readMore": "اقرأ المزيد",
    "learnMore": "اعرف أكثر",
    "track": "تتبع",
    "submit": "إرسال الطلب",
    "sending": "جارٍ الإرسال…",
    "back": "رجوع",
    "next": "متابعة",
    "close": "إغلاق",
    "retry": "أعد المحاولة",
    "viewAll": "كل الخدمات",
    "cancel": "إلغاء",
    "save": "حفظ التغييرات",
    "saving": "جارٍ الحفظ…",
    "search": "بحث",
    "searching": "جارٍ البحث…",
    "email": "راسلنا",
    "call": "اتصل بنا",
    "whatsapp": "واتساب",
    "download": "تحميل"
  },
  "states": {
    "loading": "جارٍ التحميل…",
    "error": "حدث خطأ",
    "errorBody": "تعذر تحميل البيانات الآن. يرجى المحاولة مرة أخرى.",
    "empty": "لا يوجد محتوى بعد",
    "notFoundTitle": "الصفحة غير موجودة",
    "notFoundBody": "ربما تم نقل الصفحة أو لم تعد متاحة.",
    "backHome": "العودة للرئيسية",
    "noResults": "لا توجد نتائج مطابقة لبحثك.",
    "demoLabel": "بيانات توضيحية",
    "demoTitle": "هذه شحنة توضيحية",
    "demoBody": "الشحنة المعروضة أدناه من بيانات تجريبية تُستخدم لتوضيح طريقة عمل التتبع، وليست شحنة عميل حقيقية."
  },
  "status": {
    "BOOKED": "تم الحجز",
    "ORIGIN_PICKUP": "تم التحصيل من المصدر",
    "DEPARTED_ORIGIN": "غادرت ميناء المصدر",
    "IN_TRANSIT": "في الطريق",
    "CUSTOMS_CLEARANCE": "قيد التخليص الجمركي",
    "OUT_FOR_DELIVERY": "مع مندوب التوصيل",
    "DELIVERED": "تم التسليم",
    "DELAYED": "متأخرة",
    "CANCELLED": "ملغاة"
  },
  "mode": {
    "SEA": "شحن بحري",
    "AIR": "شحن جوي",
    "ROAD": "شحن بري",
    "RAIL": "شحن بالسكة الحديد",
    "MULTIMODAL": "شحن متعدد الوسائط"
  },
  "hero": {
    "eyebrow": "وكالة شحن وتخليص جمركي مصرية · استيراد وتصدير",
    "titleLead": "شحن عالمي.",
    "titleAccent": "تنفيذ مصري.",
    "description": "شحن بحري وجوي وبري، وتخليص جمركي، ونقل داخلي — ينسقها فريق واحد مسؤول من باب المورد حتى التسليم النهائي.",
    "points": [
      "حاويات كاملة وجزئية وشحن جوي ونقل بري عابر للحدود",
      "تخليص ACI / نافذة في كل المنافذ المصرية",
      "رقم مرجعي واحد ومنسق واحد ورؤية كاملة للشحنة"
    ],
    "imageAlt": "محطة حاويات عند الغروب مع سفينة راسية وأوناش رفع",
    "panelTitle": "هل لديك شحنة معنا بالفعل؟",
    "panelSub": "أدخل رقم التتبع لعرض أحدث مرحلة مسجلة لشحنتك.",
    "scroll": "مرر للأسفل"
  },
  "home": {
    "services": {
      "eyebrow": "قدراتنا",
      "title": "خدمات متكاملة تعمل معًا",
      "description": "استخدم خدمة واحدة أو سلّمنا الرحلة بالكامل. كل ما يلي ينسقه فريقنا وشبكة شركاء معتمدة."
    },
    "why": {
      "eyebrow": "لماذا RFY",
      "title": "وكيل الشحن يُقاس بما يحدث عندما يتغير شيء",
      "description": "الأسعار سهلة المقارنة، لكن ما يتذكره العميل هو: هل كان التخليص جاهزًا؟ هل وصلت الشاحنة إلى البوابة؟ وهل رد أحد على الهاتف؟",
      "items": [
        {
          "title": "فريق واحد مسؤول",
          "body": "ملف واحد ورقم مرجعي واحد ومنسق باسمه يتابع شحنتك من الحجز حتى التسليم — لا مركز اتصالات."
        },
        {
          "title": "خبرة في التخليص",
          "body": "نقدّر الرسوم والضرائب قبل أن تتعهد بالشحنة، ونعد البيان قبل وصول السفينة، وننسق المعاينة دون تخمين."
        },
        {
          "title": "انضباط في التكلفة",
          "body": "غرامات التأخير وأيام السماح وإعادة المناولة تُخطَّط خارج الجدول، ولا تُكتشف في الفاتورة النهائية."
        },
        {
          "title": "معلومة صريحة",
          "body": "إذا تأخرت رحلة أو تغير سعر أو طُلبت معاينة، تعرف ذلك منا أولًا ومع الخيارات المتاحة."
        }
      ]
    },
    "coverage": {
      "eyebrow": "النطاق التشغيلي",
      "title": "كل منافذ مصر متصلة بالعالم",
      "description": "تدخل البضائع وتخرج من مصر عبر ثمانية منافذ نعمل في جميعها، وننسق الرحلة الدولية عبر شبكة وكلاء على أهم خطوط التجارة.",
      "portsLabel": "المنافذ المصرية",
      "modes": [
        {
          "label": "البحر المتوسط",
          "detail": "الإسكندرية · الدخيلة · دمياط · بورسعيد"
        },
        {
          "label": "البحر الأحمر",
          "detail": "السخنة · العضبية · سفاجا"
        },
        {
          "label": "الجوي",
          "detail": "مطار القاهرة الدولي · الإسكندرية"
        },
        {
          "label": "البري",
          "detail": "ممرات ليبيا · السودان · الخليج"
        }
      ],
      "mapCaption": "خطوط تجارة ومنافذ استرشادية، وليست خريطة لمكاتب أو أصول مملوكة للشركة."
    },
    "industries": {
      "eyebrow": "القطاعات",
      "title": "بضائع نتعامل معها أسبوعيًا",
      "description": "كل قطاع له نقاط فشل مختلفة، ونخطط التخليص والنقل بما يناسب قطاعك.",
      "items": [
        "الصناعة والمدخلات الإنتاجية",
        "السلع الاستهلاكية والتجزئة",
        "السيارات وقطع الغيار",
        "الكيماويات والبلاستيك",
        "الزراعة والأغذية",
        "المعدات والمشروعات"
      ]
    },
    "process": {
      "eyebrow": "طريقة عملنا",
      "title": "أربع خطوات بلا مفاجآت",
      "description": "نفس التسلسل في كل شحنة، حتى لا يعتمد شيء على ذاكرة أحد.",
      "steps": [
        {
          "title": "استلام المتطلبات",
          "body": "ترسل تفاصيل البضاعة: المصدر والوجهة والحجم والتوقيت وأي قيود تنظيمية."
        },
        {
          "title": "المسار والتسعير",
          "body": "نقترح المسار ومدة الرحلة وعرض سعر مكتوب بتفصيل عناصر التكلفة."
        },
        {
          "title": "الحجز والمستندات",
          "body": "يُثبَّت الحجز وتُعد المستندات وتُراجع قبل تحرك البضاعة."
        },
        {
          "title": "التخليص والتسليم والتقارير",
          "body": "نخلص جمركيًا ونسلم للوجهة النهائية ونبلغك بكل مرحلة فور حدوثها."
        }
      ]
    },
    "cta": {
      "eyebrow": "الخطوة التالية",
      "title": "أخبرنا بما تريد نقله.",
      "description": "أرسل تفاصيل الشحنة وسنعود إليك بخطة مسار وتقدير لمدة الرحلة وعرض سعر مكتوب.",
      "primary": "اطلب عرض سعر",
      "secondary": "تحدث مع فريق العمليات"
    }
  },
  "about": {
    "eyebrow": "من نحن",
    "title": "وكيل شحن مبني حول الرحلة المصرية",
    "lede": "RFY للخدمات اللوجستية شركة مصرية لوكالة الشحن والتخليص الجمركي. نحن لا نمتلك سفنًا ولا مخازن — نمتلك التنسيق والمستندات والمسؤولية عن شحنتك.",
    "story": {
      "title": "من نحن",
      "p1": "أسسنا الشركة بعد سنوات من العمل في الشحن شاهدنا فيها الشحنات تنجح أو تفشل بسبب التفاصيل: شهادة ناقصة، أو حجز على رحلة خاطئة، أو حاوية وصلت قبل تقديم البيان.",
      "p2": "حلّنا هو فريق صغير من ذوي الخبرة يتولى الملف بالكامل — الرحلة الدولية والرحلة المصرية والمستندات بينهما — ويخبر العميل بالحقيقة مبكرًا، حين يبقى وقت للتصرف."
    },
    "mission": {
      "title": "رسالتنا",
      "body": "نقل بضائع الاستيراد والتصدير المصرية باليقين الذي يأتي من الإعداد: مستندات صحيحة ومدد رحلة واقعية وشخص باسمه يجيب على الهاتف."
    },
    "vision": {
      "title": "رؤيتنا",
      "body": "أن نكون شريك الشحن الذي يوصي به المصنعون والتجار المصريون دون تردد — ويُقاس نجاحنا بالتعامل المتكرر لا بحجم الإعلانات."
    },
    "values": {
      "title": "قيمنا",
      "items": [
        {
          "title": "الإعداد قبل رد الفعل",
          "body": "نفضّل ساعة إضافية في المستندات على أسبوع من احتواء الأضرار."
        },
        {
          "title": "إجابات واضحة",
          "body": "مدد رحلة حقيقية وقيود حقيقية وتكاليف حقيقية — بما فيها المزعج."
        },
        {
          "title": "ملف واحد ومسؤول واحد",
          "body": "لكل شحنة منسق باسمه يعرفها من البداية للنهاية."
        },
        {
          "title": "احترام البضاعة",
          "body": "بضاعة الآخرين ومواعيدهم نتعامل معها كما لو كانت بضاعتنا ومواعيدنا."
        }
      ]
    },
    "capabilities": {
      "title": "قدرات تشغيلية",
      "intro": "ما نستطيع تقديمه اليوم، بصياغة دقيقة — دون مبالغة في حجم الشبكة.",
      "items": [
        {
          "title": "الوسائط",
          "body": "حاويات كاملة وجزئية وشحن جوي ونقل بري عابر للحدود وداخلي وشحنات مشروعات."
        },
        {
          "title": "التخليص",
          "body": "بيانات استيراد وتصدير في كل الموانئ البحرية والجافة ومطار القاهرة."
        },
        {
          "title": "المستندات",
          "body": "التسجيل المسبق ACI / نافذة وشهادات المنشأ والتصديق ودعم الفحص."
        },
        {
          "title": "النقل الداخلي",
          "body": "نقل حاويات من الميناء إلى الباب وتوزيع على مستوى الجمهورية عبر ناقلين شركاء."
        },
        {
          "title": "التخزين",
          "body": "تخزين قصير الأجل وتغليف في منشآت شركاء معتمدة قرب الموانئ — ولا نمتلك مخازن خاصة."
        },
        {
          "title": "التقارير",
          "body": "تحديثات لكل مرحلة، وملخص شهري للملفات المفتوحة عند الطلب."
        }
      ]
    },
    "leadership": {
      "title": "القيادة",
      "body": "تُدار الشركة بقيادة العمليات والتخليص الجمركي، مع إشراف تجاري من العضو المنتدب. ستُضاف السير الذاتية والصور بعد تزويد العميل بتراجم معتمدة.",
      "note": "قسم مبدئي: لا تُنسب أسماء أو مؤهلات غير حقيقية."
    },
    "memberships": {
      "title": "العضويات والامتثال",
      "body": "نعمل مع مخلصين جمركيين مرخصين وناقلين خاضعين للتنظيم. ستُنشر العضويات وأرقام الشهادات هنا بعد تقديم العميل لوثائق موثقة.",
      "note": "لا ندّعي أي عضوية غير موثقة."
    }
  },
  "servicesPage": {
    "eyebrow": "الخدمات",
    "title": "خدمات شحن مبنية حول شحنتك",
    "description": "شحن بحري وجوي وبري وتخليص ومستندات تُدار كملف واحد منسق — أو كخدمة منفردة إن كان هذا كل ما تحتاجه.",
    "included": "ما تشمله الخدمة",
    "notFound": "الخدمة غير موجودة"
  },
  "serviceDetail": {
    "pathwayTitle": "كيف تُدار هذه الخدمة",
    "pathwayNote": "نفس تسلسل العمل يُطبَّق على كل حجز نقبله.",
    "related": "خدمات مرتبطة",
    "ctaTitle": "تحتاج عرض سعر لهذه الخدمة؟",
    "ctaBody": "أرسل تفاصيل الشحنة وسنعود إليك بخطة مسار وتقدير لمدة الرحلة وعرض سعر مكتوب."
  },
  "quotePage": {
    "eyebrow": "طلب عرض سعر",
    "title": "أخبرنا عن الشحنة",
    "description": "كلما زادت التفاصيل، كان العرض أدق. المسارات المعتادة يُرد عليها خلال يوم عمل واحد.",
    "asideTitle": "ما سيحدث بعد الإرسال",
    "aside": [
      "منسق عمليات يراجع تفاصيل شحنتك بنفسه.",
      "تصلك رسالة بعرض سعر مكتوب بتفصيل عناصر التكلفة.",
      "تُقدَّر الرسوم والضرائب مقدمًا للواردات.",
      "مستنداتك تبقى سرية ولا تُشارك مع أطراف خارجية."
    ],
    "steps": [
      "بياناتك",
      "الشحنة",
      "المتطلبات"
    ],
    "form": {
      "contactTitle": "بيانات التواصل",
      "cargoTitle": "بيانات البضاعة",
      "routeTitle": "المسار",
      "extraTitle": "المتطلبات والمرفقات",
      "fullName": "الاسم بالكامل",
      "companyName": "اسم الشركة",
      "email": "البريد الإلكتروني",
      "phone": "رقم الهاتف",
      "originCountry": "بلد المصدر",
      "originCity": "مدينة / ميناء المصدر",
      "destinationCountry": "بلد الوجهة",
      "destinationCity": "مدينة / ميناء الوجهة",
      "shipmentType": "نوع الشحنة",
      "freightMode": "وسيلة الشحن",
      "cargoDescription": "وصف البضاعة",
      "cargoWeightKg": "الوزن الإجمالي (كجم)",
      "cargoVolumeCbm": "الحجم (متر مكعب)",
      "packageCount": "عدد الطرود",
      "containerType": "نوع الحاوية",
      "incoterms": "شروط التجارة (Incoterms)",
      "expectedShipDate": "تاريخ الشحن المتوقع",
      "additionalNotes": "متطلبات إضافية",
      "attachments": "إرفاق مستندات",
      "attachmentsHelp": "اختياري. حتى 3 ملفات (PDF, DOCX, XLSX, PNG, JPG) بحد أقصى 8 ميجابايت للملف.",
      "consent": "أوافق على استخدام RFY للخدمات اللوجستية لهذه البيانات لإعداد عرض السعر، وفقًا لسياسة الخصوصية.",
      "select": "اختر",
      "optional": "اختياري",
      "required": "مطلوب",
      "review": "مراجعة",
      "submit": "إرسال طلب العرض",
      "submitting": "جارٍ إرسال طلبك…",
      "errors": {
        "required": "هذا الحقل مطلوب",
        "email": "أدخل بريدًا إلكترونيًا صحيحًا",
        "phone": "أدخل رقم هاتف صحيحًا",
        "short": "يرجى إضافة تفاصيل أكثر",
        "number": "أدخل رقمًا صحيحًا",
        "consent": "يرجى الموافقة على إشعار الخصوصية للمتابعة"
      },
      "successTitle": "تم استلام طلب عرض السعر",
      "successBody": "سيراجع منسق العمليات شحنتك ويرد عليك بالبريد الإلكتروني خلال يوم عمل واحد.",
      "successReference": "رقمك المرجعي",
      "successNext": "إرسال طلب آخر",
      "responseTime": "زمن الرد المعتاد: خلال يوم عمل واحد"
    }
  },
  "trackingPage": {
    "eyebrow": "تتبع الشحنة",
    "title": "أين بضاعتي؟",
    "description": "أدخل رقم التتبع الموجود في تأكيد الحجز لعرض المراحل التي سجلها فريق العمليات.",
    "label": "رقم التتبع",
    "placeholder": "مثال: DEMO-SEA-1001",
    "button": "تتبع الشحنة",
    "helpTitle": "لم تجد رقمك؟",
    "helpBody": "رقم التتبع موجود في رسالة تأكيد الحجز. وإذا لم يكن لديك، يمكن لفريقنا البحث عنه.",
    "helpCta": "تواصل مع العمليات",
    "demoHint": "جرّب الرقم التوضيحي",
    "resultTitle": "ملخص الشحنة",
    "reference": "رقم الحجز",
    "carrier": "الناقل",
    "vessel": "السفينة / الرحلة",
    "container": "الحاوية / المعدة",
    "origin": "المصدر",
    "destination": "الوجهة",
    "etd": "المغادرة المتوقعة",
    "eta": "الوصول المتوقع",
    "delivered": "تاريخ التسليم",
    "lastLocation": "آخر موقع مسجل",
    "lastUpdate": "آخر تحديث",
    "pieces": "عدد الطرود",
    "weight": "الوزن (كجم)",
    "timeline": "مراحل الشحنة",
    "noEvents": "لم تُسجّل أي مراحل بعد.",
    "notFoundTitle": "لا توجد شحنة بهذا الرقم",
    "notFoundBody": "تحقق من الرقم وحاول مرة أخرى، أو تواصل مع فريق العمليات وسنبحث عنه لك.",
    "emptyTitle": "تتبع شحنة",
    "emptyBody": "تظهر المراحل هنا بعد البحث برقم التتبع.",
    "privacyNote": "تُعرض بيانات التتبع للرقم الذي تدخله فقط ولا تُخزَّن مؤقتًا عند وسطاء."
  },
  "contactPage": {
    "eyebrow": "اتصل بنا",
    "title": "تحدث مع فريق العمليات",
    "description": "عروض أسعار أو استفسارات تخليص أو شحنة عاجلة في الطريق — تواصل مع المكتب مباشرة.",
    "formTitle": "أرسل رسالة",
    "formSub": "نرد خلال ساعات العمل، وفي الغالب في نفس اليوم.",
    "name": "الاسم بالكامل",
    "email": "البريد الإلكتروني",
    "phone": "رقم الهاتف",
    "company": "الشركة",
    "subject": "الموضوع",
    "message": "الرسالة",
    "submit": "إرسال الرسالة",
    "submitting": "جارٍ الإرسال…",
    "successTitle": "تم إرسال الرسالة",
    "successBody": "شكرًا لك — وصلت رسالتك إلى فريق العمليات وسنرد على البريد الذي أدخلته.",
    "sendAnother": "إرسال رسالة أخرى",
    "detailsTitle": "التواصل المباشر",
    "phoneLabel": "الهاتف",
    "emailLabel": "البريد الإلكتروني",
    "whatsappLabel": "واتساب",
    "hoursLabel": "ساعات العمل",
    "officesTitle": "أين نعمل",
    "locationsNote": "عناوين المكاتب مبدئية إلى أن يؤكدها العميل.",
    "mapTitle": "موقعنا",
    "mapNote": "تُفعَّل الخريطة التفاعلية بعد تزويدنا بالموقع المعتمد للمكتب."
  },
  "careersPage": {
    "eyebrow": "الوظائف",
    "title": "اعمل في الجانب التشغيلي للتجارة",
    "description": "وكالة الشحن حرفة: مستندات وتوقيت وأعصاب هادئة. إذا كان هذا يجذبك، نود أن نسمع منك.",
    "note": "لا نعلن عن وظائف محددة حاليًا. الطلبات المسبقة تُراجع وتُحفظ في الملف.",
    "openingsTitle": "الوظائف المتاحة",
    "openingsEmpty": "لا توجد وظائف معلنة الآن.",
    "openingsEmptyBody": "تظهر هنا وظائف العمليات والتخليص والمستندات عند الحاجة إليها.",
    "applyTitle": "أرسل طلبًا مسبقًا",
    "applyBody": "أخبرنا بما تعمل فيه وما تريد العمل فيه بعد ذلك. صفحة واحدة تكفي.",
    "position": "الوظيفة المطلوبة",
    "experience": "سنوات الخبرة",
    "coverLetter": "عن نفسك",
    "cv": "إرفاق السيرة الذاتية",
    "cvHelp": "اختياري. PDF أو DOCX بحد أقصى 8 ميجابايت.",
    "submit": "إرسال الطلب",
    "submitting": "جارٍ الإرسال…",
    "successTitle": "تم استلام طلبك",
    "successBody": "شكرًا لك. طلبك لدى فريقنا وسنتواصل معك إذا كان هناك توافق."
  },
  "faqPage": {
    "eyebrow": "الأسئلة الشائعة",
    "title": "أسئلة تصلنا كثيرًا",
    "description": "إذا لم يكن سؤالك هنا، سيجيبك فريق العمليات مباشرة.",
    "items": [
      {
        "q": "هل تملكون سفنًا أو حاويات أو مخازن؟",
        "a": "لا. نحن وكيل شحن ومخلص جمركي. نتعاقد على السعة من الخطوط البحرية والجوية، ونعمل مع قائمة ناقلين معتمدين، ونرتب التخزين في منشآت شركاء عند الحاجة. هذا يمنحنا مرونة في السعة واستقلالًا في الرأي."
      },
      {
        "q": "كم يستغرق استلام عرض السعر؟",
        "a": "المسارات المعتادة تُسعَّر خلال يوم عمل. الشحنات كبيرة الحجم أو المواد الخطرة أو شحنات المشروعات قد تحتاج وقتًا أطول لتأكيد الأسعار والتصاريح مع الناقل."
      },
      {
        "q": "هل يمكنكم التخليص إذا لم تحجزوا الشحن؟",
        "a": "نعم. التخليص الجمركي والنقل الداخلي متاحان كخدمات مستقلة، بما يشمل شحنات حُجزت عبر وكيل آخر أو مباشرة مع الخط الملاحي."
      },
      {
        "q": "ما المستندات المطلوبة لتسعير واردات؟",
        "a": "الفاتورة التجارية وقائمة التعبئة ورموز HS إن كانت متاحة. ولاستلام تقدير أولي يكفي وصف البضاعة والوزن والحجم والمصدر."
      },
      {
        "q": "هل تتولون التسجيل المسبق ACI / نافذة؟",
        "a": "نعم. تسجيل بيانات الشحنة المسبقة جزء من خدمة الاستيراد لدينا، ونتحقق من حالة تسجيل المصدِّر قبل شحن البضاعة."
      },
      {
        "q": "هل التتبع لحظي؟",
        "a": "التتبع يعرض المراحل التي يسجلها فريق العمليات، ويمكن ربطه بواجهة API لناقل أو منصة رؤية. لا نعرض مواقع مُختلقة أو وصولًا متوقعًا لا يمكننا تأكيده."
      },
      {
        "q": "بأي شروط تجارية (Incoterms) تعملون؟",
        "a": "مع جميع شروط Incoterms 2020. اذكر الشرط في طلب العرض وسنحدد بوضوح التكاليف المشمولة."
      },
      {
        "q": "هل تؤمّنون على البضاعة؟",
        "a": "نرتب تأمين البضائع البحرية عند الطلب عبر شركات تأمين مرخصة، ويُؤكد التغطية كتابيًا قبل مغادرة الشحنة."
      }
    ]
  },
  "legal": {
    "privacy": {
      "title": "سياسة الخصوصية",
      "updated": "آخر تحديث: نوفمبر 2026",
      "intro": "توضح هذه السياسة ما تجمعه RFY للخدمات اللوجستية عند استخدامك هذا الموقع ولماذا، والخيارات المتاحة لك. وهي نموذج يجب أن يراجعه العميل وفق متطلبات حماية البيانات المصرية السارية قبل النشر.",
      "sections": [
        {
          "h": "البيانات التي نجمعها",
          "p": [
            "عند طلب عرض سعر أو التواصل معنا أو التقدم لوظيفة، نجمع البيانات التي ترسلها: الاسم والشركة والبريد الإلكتروني والهاتف ومعلومات الشحنة وأي مستندات ترفقها.",
            "نسجل أيضًا معلومات تقنية محدودة مثل عنوان IP الخاص بالإرسال لأغراض الأمان ومنع إساءة الاستخدام."
          ]
        },
        {
          "h": "كيف نستخدمها",
          "p": [
            "نستخدم بياناتك لإعداد عروض الأسعار وترتيب النقل والتخليص والرد على استفسارك والاحتفاظ بالسجلات التي تطلبها الجهات الجمركية والضريبية.",
            "لا نبيع البيانات الشخصية ولا نستخدمها لملفات تعريف إعلانية."
          ]
        },
        {
          "h": "مع من نشاركها",
          "p": [
            "فقط مع الأطراف اللازمة لإتمام شحنتك: الناقلون والوكلاء بالخارج والمخلصون الجمركيون المرخصون والشاحنون وشركات التأمين — وبالقدر اللازم فقط.",
            "وقد نكشف البيانات عند وجود إلزام قانوني بذلك."
          ]
        },
        {
          "h": "مدة الاحتفاظ وحقوقك",
          "p": [
            "تُحفظ سجلات العروض والشحنات للمدة التي يطلبها القانون التجاري والجمركي. والمستندات التي ترفعها تُخزَّن بشكل خاص وغير متاح للعامة.",
            "يمكنك طلب نسخة من بياناتك أو تصحيحها أو حذف ما لا يلزمنا القانون بالاحتفاظ به."
          ]
        }
      ]
    },
    "terms": {
      "title": "الشروط والأحكام",
      "updated": "آخر تحديث: نوفمبر 2026",
      "intro": "تنظم هذه الشروط استخدام هذا الموقع. أما خدمات الشحن نفسها فتُقدَّم وفق عرض السعر المكتوب والشروط التجارية القياسية للناقلين والوكلاء. ويجب أن يراجع المستشار القانوني للعميل هذا النموذج قبل النشر.",
      "sections": [
        {
          "h": "عروض الأسعار",
          "p": [
            "تُبنى العروض على المعلومات التي تقدمها وعلى الأسعار والرسوم والجداول السارية وقت الإصدار، وتخضع لتوافر السعة وتغيرات العملة ورسوم الوقود حتى تأكيد الحجز كتابيًا."
          ]
        },
        {
          "h": "محتوى الموقع",
          "p": [
            "أوصاف الخدمات ومدد الرحلة والمعلومات التشغيلية مقدمة بحسن نية وللإرشاد العام، ولا تُعد ضمانًا لمدة رحلة أو نتيجة محددة."
          ]
        },
        {
          "h": "الاستخدام المقبول",
          "p": [
            "لا يجوز استخدام الموقع لإرسال معلومات شحن غير صحيحة أو رفع ملفات ضارة أو محاولة الوصول إلى أجزاء غير مصرح لك بها."
          ]
        },
        {
          "h": "المسؤولية",
          "p": [
            "تخضع مسؤولية البضاعة للاتفاقيات الدولية السارية وشروط الناقل وأي تأمين قائم — وليس لهذا الموقع. ولا يستبعد أي مما ورد هنا مسؤولية لا يجوز استبعادها قانونًا."
          ]
        },
        {
          "h": "القانون الحاكم",
          "p": [
            "تخضع هذه الشروط لقوانين جمهورية مصر العربية، وتختص محاكم الإسكندرية بالنظر في المنازعات."
          ]
        }
      ]
    }
  },
  "footer": {
    "blurb": "وكالة شحن ومخلّص جمركي مصري يتولى الشحن البحري والجوي والبري والتخليص والنقل الداخلي — بفريق واحد مسؤول عن كل ملف.",
    "servicesTitle": "الخدمات",
    "companyTitle": "الشركة",
    "contactTitle": "التواصل",
    "legalTitle": "قانوني",
    "hours": "ساعات العمل",
    "rights": "جميع الحقوق محفوظة.",
    "placeholderNote": "بيانات التواصل ومعلومات الشركة في هذا الموقع مبدئية لأغراض العرض التوضيحي."
  },
  "notFound": {
    "eyebrow": "خطأ 404",
    "title": "هذه الصفحة غادرت الميناء",
    "body": "قد يكون الرابط قديمًا أو تم نقل الصفحة. دعنا نعد بك إلى أرض ثابتة.",
    "cta": "العودة للرئيسية",
    "secondary": "تصفح الخدمات"
  }
} as const;

export function getMarketingOld(locale: Locale) {
  return locale === "ar" ? marketingOldAr : marketingOldEn;
}
