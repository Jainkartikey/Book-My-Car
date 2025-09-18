import styles from "../index";
import { navLinks } from "../constants";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { RxHamburgerMenu } from "react-icons/rx";
import { MdMenuOpen } from "react-icons/md";
import { useState } from "react";
import { Drawer } from "antd";

function Header() {
  const { currentUser } = useSelector((state) => state.user);
  const [nav, setNav] = useState(false);

  return (
    <div className="w-full flex justify-between items-center px-6 sm:px-12 md:px-18 lg:py-6 lg:px-28  lg:max-w-[1500px] mx-auto bg-gray-800">
      
      {/* Logo */}
      <Link to="/">
        <div className="text-white text-[16px] md:text-[18px] lg:text-[20px] font-poppins font-bold">
          Book My Car
        </div>
      </Link>

      {/* Desktop Nav Links */}
      <div className="hidden lg:block">
        <ul className="flex list-none">
          {navLinks.map((navlink, index) => (
            <li key={index} className={`${index !== navLinks.length - 1 ? "mx-4" : "mx-0"}`}>
              <Link
                to={navlink.path}
                className="text-white font-poppins cursor-pointer font-semibold hover:text-green-400 transition-colors"
              >
                {navlink.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Desktop Buttons */}
      <div className="hidden lg:flex items-center gap-4">
        {!currentUser && (
          <>
            <Link to="/signIn">
              <button className="bg-green-500 text-white px-4 py-1 rounded-md font-semibold hover:bg-green-600 transition">
                Sign In
              </button>
            </Link>
            <Link to="/signup">
              <button className={`${styles.button} bg-green-500 text-white hover:bg-green-600 transition`}>
                Sign Up
              </button>
            </Link>
          </>
        )}

        {currentUser && !currentUser.isAdmin && !currentUser.isVendor && (
          <Link to="/profile">
            <img
              src={currentUser.profilePicture}
              alt="Profile"
              referrerPolicy="no-referrer"
              className="h-10 w-10 rounded-full object-cover border-2 border-green-500"
            />
          </Link>
        )}
      </div>

      {/* Mobile Menu */}
      <div className="relative lg:hidden flex items-center">
        <button onClick={() => setNav(!nav)} className="text-white text-2xl">
          {nav ? <MdMenuOpen /> : <RxHamburgerMenu />}
        </button>

        <Drawer
          destroyOnClose
          onClose={() => setNav(false)}
          open={nav}
          bodyStyle={{ padding: 0, backgroundColor: "#1f2937" }} // dark gray drawer
        >
          <div className="flex flex-col items-start justify-start gap-6 p-6">
            {navLinks.map((navlink, index) => (
              <Link
                key={index}
                to={navlink.path}
                className="text-white text-xl font-semibold hover:text-green-400 transition"
                onClick={() => setNav(false)}
              >
                {navlink.title}
              </Link>
            ))}

            {!currentUser && (
              <>
                <Link to="/signIn">
                  <button className="w-full bg-green-500 text-white px-4 py-2 rounded-md font-semibold hover:bg-green-600 transition">
                    Sign In
                  </button>
                </Link>
                <Link to="/signup">
                  <button className="w-full bg-green-500 text-white px-4 py-2 rounded-md font-semibold hover:bg-green-600 transition">
                    Sign Up
                  </button>
                </Link>
              </>
            )}

            {currentUser && !currentUser.isAdmin && !currentUser.isVendor && (
              <Link to="/profile">
                <button className="w-full bg-green-500 text-white px-4 py-2 rounded-md font-semibold hover:bg-green-600 transition">
                  Profile
                </button>
              </Link>
            )}
          </div>
        </Drawer>
      </div>
    </div>
  );
}

export default Header;
