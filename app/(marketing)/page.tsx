import Content from "./components/Content";
import Features from "./components/Features";
import Header from "./components/Header";
import Hero from "./components/Hero";

export default async function Marketing() {
  return (
    <main className="p-5 w-full">
      <div className="w-[80%] m-auto space-y-10">
        <Header/>
        <Hero/>
        <Content/>
        <Features/>
      </div>
    </main>
  );
}
