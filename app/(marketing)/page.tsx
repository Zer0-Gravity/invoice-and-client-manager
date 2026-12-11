import { Toaster } from "react-hot-toast";
import Content from "./components/Content";
import Features from "./components/Features";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Hero from "./components/Hero";
import HowItWorks from "./components/HowItWorks";
import WhyChooseUs from "./components/WhyChooseUs";

export default async function Marketing() {
  return (
    <main className="p-5 w-full">
      <Toaster/>
      <div className="w-[80%] m-auto space-y-10">
        <Header/>
        <Hero/>
        <Content/>
        <Features/>
        <HowItWorks/>
        <WhyChooseUs/>
        <Footer/>
      </div>
    </main>
  );
}
