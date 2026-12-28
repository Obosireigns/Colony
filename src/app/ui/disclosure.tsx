import { Accordion } from "@/components/ui/Accordion";
import { Tabs } from "@/components/ui/Tabs";
import { ModalDemo } from "./modal-demo";
import { PreviewSection } from "./preview-section";

const views = [
  {
    id: "phases",
    label: "Phases",
    content: <p className="type-base">The project, split into phases.</p>,
  },
  {
    id: "calendar",
    label: "Calendar",
    content: <p className="type-base">Every due date on a calendar.</p>,
  },
  {
    id: "tasks",
    label: "Tasks",
    content: <p className="type-base">All tasks in one list.</p>,
  },
];

const questions = [
  {
    question: "What is Colony?",
    answer:
      "Colony is a project workspace that takes the weight off planning. Give it a rough idea, a client brief, or a busy week, and Colony turns it into a plan your team can follow.",
  },
  {
    question: "Who is Colony built for?",
    answer:
      "Founders and small teams who run their own projects and client work, and want both in one place.",
  },
  {
    question: "How does Colony turn an idea into a structured project plan?",
    answer:
      "Colony AI asks a few questions about your idea, then suggests phases, tasks and dates for you to review.",
  },
];

export function Disclosure() {
  return (
    <>
      <PreviewSection
        title="Tabs"
        note="Click, or focus one and use the arrow keys."
      >
        <Tabs label="Project views" items={views} defaultTab="tasks" />
      </PreviewSection>

      <PreviewSection
        title="Accordion"
        note="One answer is open at a time. Enter or Space opens a question."
      >
        <Accordion items={questions} defaultOpen={0} />
      </PreviewSection>

      <PreviewSection
        title="Modal"
        note="Close it with the button, the Esc key, or a click outside."
      >
        <ModalDemo />
      </PreviewSection>
    </>
  );
}
