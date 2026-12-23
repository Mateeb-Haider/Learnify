"use client";
import Link from "next/link";
import { ThemeSwitcher } from "../utils/ThemeSwitcher";
import React, { FC, useEffect, useState } from "react";
import NavItems from "../utils/NavItems";
import { HiOutlineMenuAlt3, HiX } from "react-icons/hi";
import Logo from "./Brand/Logo";
import Login from "../components/Auth/Login";
import SignUp from "../components/Auth/SignUp";
import Verification from "../components/Auth/Verification";
import CustomModel from "../utils/CustomModel";
import { useSelector } from "react-redux";
import Image from "next/image";
import avatar from "../../public/assets/avatar.png";
import { useSession } from "next-auth/react";
import {
  useLogoutQuery,
  useSocialAuthMutation,
} from "../../redux/features/auth/authApi";
import toast from "react-hot-toast";
import { useLoadUserQuery } from "@/redux/features/api/apiSlice";
type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  activeItem: number;
  route: string;
  setRoute: (route: string) => void;
};

const Header: FC<Props> = ({ activeItem, open, setOpen, route, setRoute }) => {
  const [active, setActive] = useState(false);
  const [openSidebar, setOpenSidebar] = useState(false);
  const {data:userData, isLoading, refetch } = useLoadUserQuery(undefined,{});
  const { data } = useSession();
  const [socialAuth, { isSuccess, error }] = useSocialAuthMutation();

  const [logout, setLogout] = useState(false);
  const {} = useLogoutQuery(undefined, { skip: !logout ? true : false });

  useEffect(() => {
    if (!userData) {
      if (data) {
        socialAuth({
          email: data?.user?.email,
          name: data?.user?.name,
          avatar: data?.user?.image,
        });
        refetch();
      }
    }

     // Show success toast when social auth completed and session is available
  //  if (data && isSuccess) {
  //     toast.success("Login Successful");
  //   }
  }, [data, userData, socialAuth, isSuccess, refetch]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 85) {
        setActive(true);
      } else {
        setActive(false);
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);
  const handleClose = (e: any) => {
    if (e.target.id === "screen") {
      setOpenSidebar(false);
    }
  };
  useEffect(() => {
    if (data === null && !isLoading && !userData && !logout) {
      setLogout(true);
    }
  }, [data, isLoading, userData, logout]);

  const openAuth = (r: "Login" | "Sign-Up") => {
    setRoute(r);
    setOpen(true);
    setOpenSidebar(false);
  };

  const UserArea = ({ mobile = false }: { mobile?: boolean }) =>
    userData ? (
      <Link href="/profile" className="flex items-center gap-2" aria-label="Your profile" onClick={() => setOpenSidebar(false)}>
        <Image
          src={userData.avatar ? userData.avatar.url : avatar}
          alt={userData.name || "Profile"}
          height={36}
          width={36}
          className={`h-9 w-9 rounded-full object-cover ring-2 ${activeItem === 5 ? "ring-brand-600" : "ring-transparent"}`}
        />
        {mobile && <span className="text-sm font-medium">{userData.name}</span>}
      </Link>
    ) : (
      <div className={mobile ? "flex flex-col gap-2" : "hidden items-center gap-2 800px:flex"}>
        <button
          type="button"
          onClick={() => openAuth("Login")}
          className="rounded-lg px-3.5 py-2 text-sm font-medium text-ink-soft transition hover:bg-black/5 hover:text-ink dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-white"
        >
          Log in
        </button>
        <button
          type="button"
          onClick={() => openAuth("Sign-Up")}
          className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 dark:bg-white dark:text-ink dark:hover:bg-brand-100"
        >
          Join for free
        </button>
      </div>
    );

  return (
    // `contents` lets the sticky header stick to the page, not to this wrapper.
    <div className="contents">
      <header
        className={`sticky top-0 z-[80] w-full border-b transition-colors duration-300 ${
          active
            ? "border-black/10 bg-paper/90 backdrop-blur-md dark:border-white/10 dark:bg-[#0E1116]/90"
            : "border-transparent bg-paper dark:bg-[#0E1116]"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 lg:px-8">
          <Logo size={30} />

          <nav aria-label="Main" className="hidden flex-1 justify-center 800px:flex">
            <NavItems activeItem={activeItem} isMobile={false} />
          </nav>

          <div className="flex items-center gap-1.5">
            <ThemeSwitcher />
            <UserArea />
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={openSidebar}
              onClick={() => setOpenSidebar(true)}
              className="rounded-lg p-2 text-ink hover:bg-black/5 dark:text-white dark:hover:bg-white/10 800px:hidden"
            >
              <HiOutlineMenuAlt3 size={22} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {openSidebar && (
        <div className="fixed inset-0 z-[99999] bg-black/30 backdrop-blur-[2px]" onClick={handleClose} id="screen">
          <aside className="fixed right-0 top-0 flex h-full w-[80%] max-w-xs flex-col bg-paper p-6 shadow-2xl dark:bg-[#12161C]">
            <div className="flex items-center justify-between">
              <Logo size={28} onClick={() => setOpenSidebar(false)} />
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setOpenSidebar(false)}
                className="rounded-lg p-2 text-ink hover:bg-black/5 dark:text-white dark:hover:bg-white/10"
              >
                <HiX size={20} />
              </button>
            </div>
            <nav aria-label="Mobile" className="mt-8 flex-1">
              <NavItems activeItem={activeItem} isMobile={true} onItemClick={() => setOpenSidebar(false)} />
            </nav>
            <UserArea mobile />
            <p className="mt-6 text-xs text-ink-muted dark:text-gray-500">© {new Date().getFullYear()} Learnify</p>
          </aside>
        </div>
      )}
      {route === "Login" && (
        <>
          {open && (
            <CustomModel
              open={open}
              setOpen={setOpen}
              setRoute={setRoute}
              activeItem={activeItem}
              component={Login}
              refetch={refetch}
            />
          )}
        </>
      )}
      {route === "Sign-Up" && (
        <>
          {open && (
            <CustomModel
              open={open}
              setOpen={setOpen}
              setRoute={setRoute}
              activeItem={activeItem}
              component={SignUp}
            />
          )}
        </>
      )}

      {route === "Verification" && (
        <>
          {open && (
            <CustomModel
              open={open}
              setOpen={setOpen}
              setRoute={setRoute}
              activeItem={activeItem}
              component={Verification}
            />
          )}
        </>
      )}
    </div>
  );
};

export default Header;
