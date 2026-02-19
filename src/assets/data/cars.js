import car1 from '../images/car1.webp';
import car2 from '../images/car2.webp';
import car3 from '../images/car3.webp';
import car4 from '../images/car4.webp';
import car5 from '../images/car5.webp';
import car6 from '../images/car6.webp';

const cars = [
  {
    id: 1,
    image: car1,
    title: "Classic Elegance",
    description:
      "A timeless classic that defines elegance. This vintage beauty features sweeping lines, chrome accents, and a roaring engine that takes you back to the golden age of motoring. Perfect for Sunday drives and turning heads wherever you go.",
    specifications: {
      year: "1965",
      engine: "V8 5.0L",
      mileage: "45,200",
      condition: "Excellent"
    },
    provenance: "Originally delivered to a prominent collector in California, this vehicle has maintained a distinguished ownership lineage. Underwent a comprehensive frame-off restoration in 2018, returning every component to factory specification. The meticulous process included engine rebuild, premium leather interior refinishing, and a museum-quality paint restoration."
  },
  {
    id: 2,
    image: car2,
    title: "The Speedster",
    description:
      "Built for speed and style, this roadster evokes the spirit of 1950s racing. With its aerodynamic curves and open-top design, it offers an exhilarating driving experience that connects you directly with the road.",
    specifications: {
      year: "1957",
      engine: "Inline-4 1.6L",
      mileage: "28,900",
      condition: "Concours"
    },
    provenance: "Factory racing pedigree with documented participation in period hill climbs across Europe. Numbers-matching drivetrain with original competition modifications. Complete service history from new, featuring regular maintenance by marque specialists. Recent gold-level concours award winner."
  },
  {
    id: 3,
    image: car3,
    title: "Royal Cruiser",
    description:
      "Luxury redefined. The Royal Cruiser offers a plush interior with handcrafted leather seats and wood trim. Its smooth suspension ensures a ride as comfortable as it is sophisticated, making every journey a royal affair.",
    specifications: {
      year: "1962",
      engine: "V12 6.3L",
      mileage: "67,300",
      condition: "Restored"
    },
    provenance: "Originally commissioned for European royalty, featuring bespoke coachwork and handcrafted interior appointments. Maintained in climate-controlled storage for over four decades. Recent comprehensive mechanical overhaul and preservation of all original luxury features including power windows and premium audio system."
  },
  {
    id: 4,
    image: car4,
    title: "Urban Legend",
    description:
      "A rare gem from a bygone era. Known for its distinct grille and iconic headlights, this car is a favorite among collectors. It combines rugged durability with a charm that is impossible to replicate in modern vehicles.",
    specifications: {
      year: "1970",
      engine: "Inline-6 2.8L",
      mileage: "89,400",
      condition: "Original"
    },
    provenance: "Rare survivor with matching numbers and original paint. Single-family ownership from new until 2015. Complete documentation including original window sticker, delivery receipt, and every service record. Represents the pinnacle of 1970s automotive engineering with period-correct features preserved throughout."
  },
  {
    id: 5,
    image: car5,
    title: "Midnight Runner",
    description:
      "Sleek, black, and mysterious. The Midnight Runner is designed for those who appreciate the darker side of vintage allure. Its powerful V8 engine purrs with a deep rumble, promising power and performance.",
    specifications: {
      year: "1969",
      engine: "V8 7.0L",
      mileage: "52,100",
      condition: "Modified"
    },
    provenance: "Built during the muscle car golden era with factory performance package. Underwent sympathetic performance upgrades in the 1990s including suspension enhancements and brake improvements. Retains original bodywork with professional refinish in period-correct color. Documented show winner with multiple best-in-class awards."
  },
  {
    id: 6,
    image: car6,
    title: "Sunset Boulevard",
    description:
      "Capture the essence of California dreams with this convertible. Finished in a stunning tailored paint job, it's the perfect companion for coastal drives as the sun sets, embodying freedom and adventure.",
    specifications: {
      year: "1973",
      engine: "V8 5.7L",
      mileage: "34,600",
      condition: "Pristine"
    },
    provenance: "California car from new with zero rust and original soft top. Featured in period automotive publications and classic car calendars. Professional rotisserie restoration completed in 2020 with show-quality results. Every mechanical system rebuilt to exceed original specifications while maintaining authenticity."
  },
];

export default cars;
