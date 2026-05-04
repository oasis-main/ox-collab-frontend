import { AppShell, Burger, Group, NavLink, Title } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconChartScatter3d, IconHome } from "@tabler/icons-react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { EmbeddingPage } from "./pages/EmbeddingPage";
import { Home } from "./pages/Home";
import { RecordDetail } from "./pages/RecordDetail";

export default function App() {
  const [opened, { toggle }] = useDisclosure();
  const { pathname } = useLocation();

  return (
    <AppShell
      header={{ height: 56 }}
      navbar={{ width: 240, breakpoint: "sm", collapsed: { mobile: !opened } }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md">
          <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
          <Title order={4}>ox-data-collab</Title>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <NavLink
          component={Link}
          to="/"
          label="Records"
          leftSection={<IconHome size={18} />}
          active={pathname === "/"}
        />
        <NavLink
          component={Link}
          to="/embedding"
          label="Embedding map"
          leftSection={<IconChartScatter3d size={18} />}
          active={pathname === "/embedding"}
        />
      </AppShell.Navbar>

      <AppShell.Main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/records/:id" element={<RecordDetail />} />
          <Route path="/embedding" element={<EmbeddingPage />} />
        </Routes>
      </AppShell.Main>
    </AppShell>
  );
}
