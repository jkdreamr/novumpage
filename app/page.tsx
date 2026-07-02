import Providers from "@/components/Providers";
import BackgroundCanvas from "@/components/BackgroundCanvas";
import Chrome from "@/components/Chrome";
import Landing from "@/components/sections/Landing";
import Labs from "@/components/sections/Labs";
import Studio from "@/components/sections/Studio";
import Hyphen from "@/components/sections/Hyphen";
import Team from "@/components/sections/Team";
import Close from "@/components/sections/Close";

export default function Page() {
  return (
    <Providers>
      <BackgroundCanvas />
      <Chrome />
      <main id="main">
        <Landing />
        <Labs />
        <Studio />
        <Hyphen />
        <Team />
        <Close />
      </main>
    </Providers>
  );
}
