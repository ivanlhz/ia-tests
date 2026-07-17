const unsplash = (id: string, width = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=86`;

export const contact = {
  phoneDisplay: "644 28 17 90",
  phoneHref: "tel:+34644281790",
  email: "hola@migamia.es",
  address: "Calle del Pez, 18 · Madrid",
  hours: "Mar–Sáb · 10:00–19:00",
  instagram: "@migamia.obrador",
  instagramHref: "https://www.instagram.com/"
} as const;

export const orderLink = (message = "Hola Miga Mía, quiero hacer un pedido.") =>
  `https://wa.me/34644281790?text=${encodeURIComponent(message)}`;

export type ValueIcon = "piping" | "ingredients" | "calendar" | "bicycle";

export type Value = {
  icon: ValueIcon;
  title: string;
  copy: string;
};

export const values: Value[] = [
  {
    icon: "piping",
    title: "Hecho para ti",
    copy: "Cada diseño empieza con tu historia."
  },
  {
    icon: "ingredients",
    title: "Ingredientes reales",
    copy: "Mantequilla, fruta y cacao de verdad."
  },
  {
    icon: "calendar",
    title: "Sin prisas",
    copy: "Reservas con 72 h para hacerlo bien."
  },
  {
    icon: "bicycle",
    title: "Cerca de casa",
    copy: "Recogida y reparto en Madrid."
  }
];

export type Product = {
  number: string;
  name: string;
  flavor: string;
  price: string;
  image: string;
  alt: string;
  fallback: string;
  position?: string;
};

export const products: Product[] = [
  {
    number: "01",
    name: "La Ondulada",
    flavor: "Vainilla, fresa y mascarpone",
    price: "desde 48 €",
    image: unsplash("photo-1602663491496-73f07481dbea"),
    alt: "Tarta de fresa y nata decorada artesanalmente",
    fallback: "/images/fallback-cake.svg",
    position: "50% 48%"
  },
  {
    number: "02",
    name: "Medianoche",
    flavor: "Cacao, cereza y nata",
    price: "desde 52 €",
    image: unsplash("photo-1469533667357-006056eaf780"),
    alt: "Tarta de chocolate oscuro con cerezas",
    fallback: "/images/fallback-cake.svg",
    position: "50% 52%"
  },
  {
    number: "03",
    name: "Flores que se comen",
    flavor: "Caja de 8 galletas glaseadas",
    price: "26 €",
    image: unsplash("photo-1639610806434-ef56b7522338"),
    alt: "Galletas decoradas a mano con glaseado",
    fallback: "/images/fallback-cookies.svg",
    position: "50% 50%"
  },
  {
    number: "04",
    name: "Sol de limón",
    flavor: "Limón, pistacho y merengue",
    price: "desde 46 €",
    image: unsplash("photo-1515754164677-ec9796621bcb"),
    alt: "Tarta de limón con acabado de merengue",
    fallback: "/images/fallback-cake.svg",
    position: "50% 52%"
  }
];

export type Testimonial = {
  quote: string;
  name: string;
  occasion: string;
  image: string;
  alt: string;
  fallback: string;
};

export const testimonials: Testimonial[] = [
  {
    quote: "Entendieron la idea a la primera y la tarta era todavía más bonita en persona.",
    name: "Lucía M.",
    occasion: "Cumpleaños 30",
    image: unsplash("photo-1602663491496-73f07481dbea", 500),
    alt: "Tarta del cumpleaños de Lucía",
    fallback: "/images/fallback-cake.svg"
  },
  {
    quote: "Las galletas parecían pequeñas obras de arte. No quedó ni una.",
    name: "Marta y Ana",
    occasion: "Boda",
    image: unsplash("photo-1639610806434-ef56b7522338", 500),
    alt: "Galletas glaseadas de la boda de Marta y Ana",
    fallback: "/images/fallback-cookies.svg"
  },
  {
    quote: "Sabor de pastelería de toda la vida, diseño de ahora. Repetiremos.",
    name: "Diego R.",
    occasion: "Aniversario",
    image: unsplash("photo-1469533667357-006056eaf780", 500),
    alt: "Tarta de chocolate del aniversario de Diego",
    fallback: "/images/fallback-cake.svg"
  }
];

export const imagery = {
  hero: unsplash("photo-1602663491496-73f07481dbea", 1800),
  heroDetail: unsplash("photo-1558234469-50fc184d1cc9", 700),
  ingredients: unsplash("photo-1571115177098-24ec42ed204d", 1400),
  closing: unsplash("photo-1639610806434-ef56b7522338", 1500)
} as const;
