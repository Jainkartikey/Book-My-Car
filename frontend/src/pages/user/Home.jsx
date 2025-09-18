import styles from "../../index";
import Herocar from "../../Assets/homepage_car_copy.jpeg";
import CarSearch from "./CarSearch";
import { HeroParallax } from "../../components/ui/Paralax";
import { useRef, useEffect } from "react";

import Swal from "sweetalert2";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setIsSweetAlert } from "../../redux/user/userSlice";
import Footers from "../../components/Footer";

function Home() {
  const ref = useRef(null);
  const { isSweetAlert } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // ✅ Run SweetAlert only when isSweetAlert is true
  useEffect(() => {
    if (isSweetAlert) {
      Swal.fire({
        title: "",
        text: "Vehicle Booked Successfully",
        icon: "success",
        showDenyButton: true,
        confirmButtonText: "Go to Home",
        confirmButtonColor: "#22c55e",
        denyButtonColor: "black",
        denyButtonText: `See Orders`,
      }).then((result) => {
        if (result.isConfirmed) {
          navigate("/");
        } else if (result.isDenied) {
          navigate("/profile/orders");
        }
      });
      dispatch(setIsSweetAlert(false));
    }
  }, [isSweetAlert, dispatch, navigate]);

  return (
    <>
      {/* Hero Section */}
      <div className="relative h-[100vh] pb-10 w-full mx-auto sm:max-w-[900px] lg:max-w-[1500px] bg-white min-h-[72vh] md:min-h-[60vh] lg:min-h-[73vh]">
        <div
          className={`px-6 md:px-12 lg:px-28 relative z-10 w-full justify-between items-center flex flex-col sm:flex-row mt-[30px] md:mt-[80px] gap-6`}
        >
          {/* Left Content */}
          <div>
            <p className={`py-1 text-[9px] md:text-[12px] ${styles.paragraph}`}>
              Plan your trip now
            </p>
            <h1
              className={`${styles.heading2} font-extrabold text-[28px] leading-8 lg:font-bold mb-4 lg:text-[48px] lg:mb-4`}
            >
              Save <span className="text-green-600">big</span> with our <br />
              car rental
            </h1>
            <p className={`${styles.paragraph} text-justify mb-4`}>
              Rent the car of your dreams. Unbeatable prices, unlimited miles,
              flexible pick-up options and much more.
            </p>
            <div className="mt-6 lg:mt-[20px] flex gap-3">
              <button
                onClick={() =>
                  ref.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "center",
                  })
                }
                className="bg-green-500 text-black text-[12px] md:text-[16px] py-2 px-3 rounded-sm font-semibold lg:py-2 lg:px-5"
              >
                Book Ride{" "}
                <span className="ml-2">
                  <i className="bi bi-check-circle-fill"></i>
                </span>
              </button>
              <button
                onClick={() =>
                  ref.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "center",
                  })
                }
                className="bg-black text-white rounded-sm text-[12px] md:text-[16px] px-3 py-2 lg:py-2 lg:px-5"
              >
                Learn More{" "}
                <span>
                  <i className="bi bi-chevron-right"></i>
                </span>
              </button>
            </div>
          </div>

          {/* Right Hero Image */}
          <div className="object-contain hidden sm:block">
            <img src={Herocar} alt="Car rental hero" />
          </div>
        </div>

        {/* Background Pattern */}
        <div className="absolute h-full w-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>
      </div>

      {/* Car Search Section (closer to Hero) */}
      <div ref={ref} >
        <CarSearch />
      </div>

      {/* Parallax & Footer */}
      <HeroParallax />
      <Footers />
    </>
  );
}

export default Home;
