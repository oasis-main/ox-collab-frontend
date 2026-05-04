import { Container, Group, SegmentedControl, Stack, Title } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "../api/client";
import { RecordCard } from "../components/RecordCard";

export function Home() {
  const [source, setSource] = useState<string>("all");
  const { data: records = [] } = useQuery({
    queryKey: ["records", source],
    queryFn: () => api.listRecords(source === "all" ? undefined : source),
  });

  return (
    <Container size="md" py="xl">
      <Stack gap="lg">
        <Group justify="space-between">
          <Title order={2}>Records</Title>
          <SegmentedControl
            value={source}
            onChange={setSource}
            data={[
              { label: "All", value: "all" },
              { label: "LLM data", value: "argilla" },
              { label: "ML profiling", value: "profiling" },
            ]}
          />
        </Group>

        <Stack gap="sm">
          {records.length === 0 && (
            <Title order={4} c="dimmed" ta="center" mt="xl">
              No records yet. Wire up an adapter to see data here.
            </Title>
          )}
          {records.map((r) => (
            <RecordCard key={r.id} record={r} />
          ))}
        </Stack>
      </Stack>
    </Container>
  );
}
