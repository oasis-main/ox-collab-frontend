import { Badge, Container, Divider, Group, Paper, Stack, Text, Title } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { api } from "../api/client";
import { CommentThread } from "../components/CommentThread";
import { VoteButtons } from "../components/VoteButtons";

export function RecordDetail() {
  const { id } = useParams();
  const recordId = Number(id);

  const { data: record, isLoading } = useQuery({
    queryKey: ["record", recordId],
    queryFn: () => api.getRecord(recordId),
    enabled: !isNaN(recordId),
  });

  if (isLoading || !record) {
    return (
      <Container size="md" py="xl">
        <Text c="dimmed">Loading…</Text>
      </Container>
    );
  }

  return (
    <Container size="md" py="xl">
      <Stack gap="lg">
        <Paper withBorder p="lg" radius="md">
          <Group align="flex-start" wrap="nowrap" gap="md">
            <VoteButtons recordId={record.id} score={record.score} />
            <div style={{ flex: 1 }}>
              <Group justify="space-between">
                <Title order={3}>{record.title}</Title>
                <Badge variant="light">{record.source}</Badge>
              </Group>
              <Text mt="md" style={{ whiteSpace: "pre-wrap" }}>
                {record.body}
              </Text>
              {Object.keys(record.extra).length > 0 && (
                <Paper bg="gray.0" p="sm" mt="md" radius="sm">
                  <Text size="xs" c="dimmed" mb={4}>
                    extra
                  </Text>
                  <Text size="xs" component="pre" style={{ margin: 0, whiteSpace: "pre-wrap" }}>
                    {JSON.stringify(record.extra, null, 2)}
                  </Text>
                </Paper>
              )}
            </div>
          </Group>
        </Paper>

        <Divider label="Discussion" labelPosition="center" />
        <CommentThread recordId={record.id} />
      </Stack>
    </Container>
  );
}
