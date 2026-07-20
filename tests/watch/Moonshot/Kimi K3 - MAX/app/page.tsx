import WatchCanvas from "@/components/scene/WatchCanvas";
import { Nav } from "@/components/ui/Nav";
import { Loader } from "@/components/ui/Loader";
import { StorySection } from "@/components/ui/StorySection";
import { Sections } from "@/components/ui/Sections";
import { ExploreUI } from "@/components/ui/ExploreUI";
import { RequestDialog } from "@/components/ui/RequestDialog";

export default function Home() {
  return (
    <>
      <Loader />
      <Nav />
      {/* fixed WebGL layer behind everything */}
      <WatchCanvas />
      <main>
        <StorySection />
        <Sections />
      </main>
      <ExploreUI />
      <RequestDialog />
    </>
  );
}
