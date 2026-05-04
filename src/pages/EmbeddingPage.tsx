import { Button, Container, Group, Notification, SegmentedControl, Stack, Title } from "@mantine/core";
import { IconRefresh } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "../api/client";
import { EmbeddingViewer } from "../components/EmbeddingViewer";

export function EmbeddingPage() {
  const [source, setSource] = useState<string>("all");
  const [notice, setNotice] = useState<string | null>(null);

  const refresh = useMutation({
    mutationFn: () => api.refreshEmbeddings(),
    onSuccess: (data) => setNotice(`Embedded ${data.embedded} new records.`),
    onError: (err) => setNotice(`Embedding failed: ${(err as Error).message}`),
  });

  return (
    <Container size="lg" py="xl">
      <Stack gap="md">
        <Group justify="space-between">
          <Title order={2}>Embedding map</Title>
          <Group>
            <SegmentedControl
              value={source}
              onChange={setSource}
              data={[
                { label: "All", value: "all" },
                { label: "LLM data", value: "argilla" },
                { label: "ML profiling", value: "profiling" },
              ]}
            />
            <Button
              variant="light"
              leftSection={<IconRefresh size={16} />}
              onClick={() => refresh.mutate()}
              loading={refresh.isPending}
            >
              Embed pending
            </Button>
          </Group>
        </Group>

        {notice && (
          <Notification color="blue" onClose={() => setNotice(null)}>
            {notice}
          </Notification>
        )}

        <EmbeddingViewer source={source === "all" ? undefined : source} />
      </Stack>
    </Container>
  );
}
