import { Container, Eyebrow, Heading, Text } from "@/components/ui/Typography";
export const PageHeader = ({
  eyebrow,
  title,
  text,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
}) => (
  <div className="border-b border-black/5 bg-sand/50 py-16">
    <Container>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Heading as="h1">{title}</Heading>
      {text && <Text className="mt-3 max-w-2xl text-lg">{text}</Text>}
    </Container>
  </div>
);
