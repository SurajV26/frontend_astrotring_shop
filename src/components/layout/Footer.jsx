import React /*, { useEffect } */ from "react";
import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { FaFacebook, FaInstagram, FaTwitter, FaYoutube } from "react-icons/fa";
// import { SlSocialInstagram } from "react-icons/sl";
// import { FaGooglePlay, FaApple } from "react-icons/fa";
import { useSelector } from "react-redux";
import { useGetPolicyCategoriesQuery } from "../../redux/policyApi";

const Footer = () => {



  const { productCategories /*, loading */ } = useSelector((state) => state.product);

  // console.log(productCategories)



  // Map API categories to { id, label } format
  const categories = productCategories.map((cat) => ({
    id: cat.id,
    label: cat.name ,
    slug:cat.slug // adjust based on API response
  }));

  // Filter out "all" if needed (or keep as is)
  const collectionCategories = categories.filter((cat) => cat.slug !== "all");


  const {
    data: policyCategories = [],
    isLoading,
    isError,
    refetch,
  } = useGetPolicyCategoriesQuery();

  return (
    <footer className="footer bg-[#f7f5f2] border-t border-gray-300 mt-8">
      <div className="relative isolate overflow-hidden bg-linear-to-b from-white to-[#fff1d2] mx-auto px-4 pt-8 pb-[42vw] lg:px-8 min-[1200px]:pb-[14vw]">
        <picture className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 block mask-[linear-gradient(to_bottom,transparent,black_75%)]">
          <source media="(max-width: 1199px)" srcSet="/footer-mobile.jpeg" width="1122" height="1402" />
          <img src="/footer-landscape.jpeg" alt="" width="1600" height="378" loading="lazy" decoding="async" className="block h-auto w-full" />
        </picture>
        {/* ABOUT */}
        <div className="lg:col-span-1">
          <Link to="/">
            <img src="/logo.png" alt="Astrotring" className="h-10 mb-4" />
          </Link>
          <p className="text-sm text-gray-700 leading-relaxed">
            Astrotring Shop offers a curated collection of authentic astrology
            and spiritual products designed to enhance positivity and balance in
            life. Explore a wide range of gemstones, rudraksha, healing
            bracelets, and vastu items carefully selected by experts.
          </p>
        </div>
        <hr className="text-gray-300 mt-4" />
        <br />
        {/* Main Footer Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 pb-8">
          {/* COLLECTIONS - Dynamic from productCategories */}
          <div>
            <h2 className="text-gray-900 border-b-2 border-amber-500 inline-block pb-1 font-semibold text-lg">
              Collections
            </h2>
            <ul className="mt-4 space-y-2">
              {collectionCategories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.slug}`} // 👈 hash link
                    className="flex items-center gap-2 text-sm text-gray-700 transition-all duration-300 hover:text-amber-600 hover:translate-x-1"
                  >
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* RESOURCES */}
          {/* <div>
            <h2 className="text-gray-900 border-b-2 border-amber-500 inline-block pb-1 font-semibold text-lg">
              More Info
            </h2>
            <ul className="mt-4 space-y-2">
              <li>
                <Link
                  to="/gemstones"
                  className="flex items-center gap-2 text-sm text-gray-700 transition-all duration-300 hover:text-amber-600 hover:translate-x-1"
                >
                  About Gemstones
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="flex items-center gap-2 text-sm text-gray-700 transition-all duration-300 hover:text-amber-600 hover:translate-x-1"
                >
                  Zodiac Signs
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="flex items-center gap-2 text-sm text-gray-700 transition-all duration-300 hover:text-amber-600 hover:translate-x-1"
                >
                  Numerology
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="flex items-center gap-2 text-sm text-gray-700 transition-all duration-300 hover:text-amber-600 hover:translate-x-1"
                >
                  Vastu Shastra
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="flex items-center gap-2 text-sm text-gray-700 transition-all duration-300 hover:text-amber-600 hover:translate-x-1"
                >
                  Tarot
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="flex items-center gap-2 text-sm text-gray-700 transition-all duration-300 hover:text-amber-600 hover:translate-x-1"
                >
                  Love Calculator
                </Link>
              </li>
            </ul>
          </div> */}

          {/* Privacy Policy */}
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-gray-900 border-b-2 border-amber-500 inline-block pb-1 font-semibold text-lg">
                Corporate Info
              </h2>
              <ul className="mt-4 space-y-2">
                {/* Previous static footer links */}
                {/*
                <li>
                  <Link
                    to="/contact-information"
                    className="flex items-center gap-2 text-sm text-gray-700 transition-all duration-300 hover:text-amber-600 hover:translate-x-1"
                  >
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link
                    to="/privacy-policy"
                    className="flex items-center gap-2 text-sm text-gray-700 transition-all duration-300 hover:text-amber-600 hover:translate-x-1"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    to="/terms-conditions"
                    className="flex items-center gap-2 text-sm text-gray-700 transition-all duration-300 hover:text-amber-600 hover:translate-x-1"
                  >
                    Terms & Conditions
                  </Link>
                </li>
                <li>
                  <Link
                    to="/refund-policy"
                    className="flex items-center gap-2 text-sm text-gray-700 transition-all duration-300 hover:text-amber-600 hover:translate-x-1"
                  >
                    Refund & Cancellation
                  </Link>
                </li>
                <li>
                  <Link
                    to="/shipping-policy"
                    className="flex items-center gap-2 text-sm text-gray-700 transition-all duration-300 hover:text-amber-600 hover:translate-x-1"
                  >
                    Shipping Policy
                  </Link>
                </li>
                <li>
                  <Link
                    to="/disclaimer"
                    className="flex items-center gap-2 text-sm text-gray-700 transition-all duration-300 hover:text-amber-600 hover:translate-x-1"
                  >
                    Disclaimer
                  </Link>
                </li>
                */}
                {policyCategories.map((category) => (
                  <li key={category.id}>
                    <Link
                      to={`/policies/${encodeURIComponent(category.slug)}`}
                      className="flex items-center gap-2 text-sm text-gray-700 transition-all duration-300 hover:text-amber-600 hover:translate-x-1"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
                {isLoading && <li className="text-sm text-gray-700" role="status">Loading policies…</li>}
                {isError && (
                  <li className="text-sm text-gray-700">
                    Unable to load policies. <button className="underline" onClick={refetch}>Try again</button>
                  </li>
                )}
              </ul>
            </div>
          </div>

          
          {/* affiliate program */}
          <div>
            <h2 className="text-gray-900 border-b-2 border-amber-500 inline-block pb-1 font-semibold text-lg">
              Affiliate Program
            </h2>

            <ul className="mt-4 space-y-2">
              <li>
                <Link
                  to="/become-an-affiliate"
                  className="flex items-center gap-2 text-sm text-gray-700 transition-all duration-300 hover:text-amber-600 hover:translate-x-1"
                >
                  Become an Affiliate
                </Link>
              </li>
            </ul>
          </div>

          {/* CONTACT  */}
          <div>
            <h2 className="text-gray-900 border-b-2 border-amber-500 inline-block pb-1 font-semibold text-lg">
              Contact Info
            </h2>
            <Link to="/contact-information" className="block mt-4 text-sm text-gray-700 hover:text-amber-600">
              Contact Us
            </Link>

            <p className="text-sm text-gray-700 leading-relaxed mt-4">
              We are available 24x7 on chat support,{" "}
              <a
                href="https://wa.me/919485628238?text=Hi"
                target="_blank"
                rel="noopener noreferrer"
                className="group/link relative inline-block font-normal text-amber-600 hover:text-amber-700 transition-colors duration-300 cursor-pointer"
              >
                click to start chat.
                <span className="absolute bottom-[-2px] left-0 w-full h-[1.5px] bg-amber-500 scale-x-0 group-hover/link:scale-x-100 transition-transform duration-300 origin-left" />
              </a>
            </p>

            <div className="mt-4">
              <a
                href="mailto:care@astrotring.com"
                className="flex items-center gap-3 text-sm text-gray-700 hover:text-amber-600 transition group flex-wrap"
              >
                <Mail className="size-8 text-[#EA4335] border border-gray-600 p-1.5 rounded-full group-hover:bg-amber-600 group-hover:border-amber-600 group-hover:text-white transition" />
                <span className="group/link relative inline-block font-normal transition-colors duration-300 cursor-pointer">
                  care@astrotring.com
                  <span className="absolute bottom-[-2px] left-0 w-full h-[1.5px] bg-amber-500 scale-x-0 group-hover/link:scale-x-100 transition-transform duration-300 origin-left" />
                </span>
              </a>
            </div>

            {/* social icons */}

            <div className="flex flex-wrap gap-2 mt-5">
              {[
                {
                  Icon: FaFacebook,
                  href: "https://www.facebook.com/profile.php?id=61589487082042",
                  textColor: "text-[#1877F2]",
                },
                {
                  Icon: FaInstagram,
                  href: "https://www.instagram.com/astrotring/",
                  textColor: "text-[#E4405F]",
                },
                {
                  Icon: FaTwitter,
                  href: "coming-soon",
                  textColor: "text-[#1DA1F2]",
                },
                {
                  Icon: FaYoutube,
                  href: "coming-soon",
                  textColor: "text-[#FF0000]",
                },
              ].map(({ Icon, href, textColor }, i) => (
                <a
                  key={i}
                  href={href}
                  target="_blank"
                  className="border border-gray-600 rounded-full h-8 w-8 grid place-items-center text-gray-700 hover:bg-amber-600 hover:border-amber-600 hover:text-white transition"
                >
                  {React.createElement(Icon, { className: `size-5 ${textColor}` })}
                </a>
              ))}
            </div>
          </div>

          {/* APP google play and app store button */}
          {/* <div>
            <h3 className="text-gray-900 border-b-2 border-amber-500 inline-block pb-1 font-semibold text-lg">
              Download Our App
            </h3>
            <div className="flex flex-col gap-3 mt-4">
            
              <Link
                to="coming-soon"
                className="flex items-center gap-2 bg-black text-white rounded-lg px-4 py-2 hover:bg-gray-800 transition-all duration-300 hover:scale-105 shadow-md w-fit min-w-[160px]"
              >
                <FaGooglePlay size={20} className="text-white" />
                <div className="flex flex-col leading-tight text-left">
                  <span className="text-[8px] font-light">GET IT ON</span>
                  <span className="text-xs font-semibold">Google Play</span>
                </div>
              </Link>

              <Link
                to="coming-soon"
                className="flex items-center gap-2 bg-black text-white rounded-lg px-4 py-2 hover:bg-gray-800 transition-all duration-300 hover:scale-105 shadow-md w-fit min-w-[160px]"
              >
                <FaApple size={20} className="text-white" />
                <div className="flex flex-col leading-tight text-left">
                  <span className="text-[8px] font-light">Download on the</span>
                  <span className="text-xs font-semibold">App Store</span>
                </div>
              </Link>
            </div>
          </div> */}
        </div>

        {/* DISCLAIMER */}
        {/* <div className="border-t border-gray-300 py-4">
          <p className="text-xs text-gray-500 leading-relaxed text-center md:text-left">
            <span className="font-semibold">Disclaimer:</span> Astrology services on{" "}
            <a href="https://astrotring.com" target="_blank" className="text-amber-600 hover:underline">www.astrotring.com</a>{" "}
            are provided for guidance and knowledge purposes only. Results may vary. Please read our full{" "}
            <Link to="/disclaimer" target="_blank" className="text-amber-600 hover:underline"> Disclaimer</Link>{" "}
            before using the website.
          </p>
        </div> */}
      </div>

      {/* COPYRIGHT */}
      <div className="bg-black text-white text-center py-5">
        © {new Date().getFullYear()} Astrotring. All Rights Reserved.
      </div>
    </footer>
  );
};

export default Footer;
