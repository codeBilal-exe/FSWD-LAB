import headphonesImage from "../assets/products/headphones.jpg";
import toteImage from "../assets/products/tote.jpg";
import watchImage from "../assets/products/watch.jpg";
import sneakersImage from "../assets/products/sneakers.jpg";
import cameraImage from "../assets/products/camera.jpg";
import lampImage from "../assets/products/lamp.jpg";

export const products = [
  {
    id: 1,
    name: "Studio Wireless Headphones",
    category: "Audio",
    price: 129,
    rating: 5,
    description: "Immersive sound with soft, all-day ear cushions.",
    image: headphonesImage,
  },
  {
    id: 2,
    name: "Everyday Carry Tote",
    category: "Accessories",
    price: 58,
    rating: 5,
    description: "A durable, roomy companion for your daily routine.",
    image: toteImage,
  },
  {
    id: 3,
    name: "Form Everyday Watch",
    category: "Accessories",
    price: 89,
    rating: 4,
    description: "A clean dial, reliable movement, and timeless strap.",
    image: watchImage,
  },
  {
    id: 4,
    name: "Move Everyday Sneakers",
    category: "Everyday",
    price: 96,
    rating: 5,
    description: "Lightweight comfort with a versatile silhouette.",
    image: sneakersImage,
  },
  {
    id: 5,
    name: "Pocket Film Camera",
    category: "Tech",
    price: 74,
    rating: 4,
    description: "Bring a little spontaneity back to your photos.",
    image: cameraImage,
  },
  {
    id: 6,
    name: "Halo Portable Lamp",
    category: "Home",
    price: 64,
    rating: 5,
    description: "A warm, rechargeable glow for your favorite corner.",
    image: lampImage,
  },
];

export const categories = [
  "All products",
  "Audio",
  "Accessories",
  "Everyday",
  "Tech",
  "Home",
];
