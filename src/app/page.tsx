import { HomePage } from "./home-page";
import { experienceRegistry } from "@/lib/experiences";

export default function Page() {
  return <HomePage experiences={experienceRegistry} />;
}
