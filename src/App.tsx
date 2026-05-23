import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider, useAccount } from "wagmi";
import { RainbowKitProvider, darkTheme } from "@rainbow-me/rainbowkit";
import { config } from "./wagmi.config";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import { useUpsertUser } from "@pullbase/api-client";

import Home from "./pages/home";
import ModelsList from "./pages/models";
import ModelDetail from "./pages/models/[id]";
import DatasetsList from "./pages/datasets";
import DatasetDetail from "./pages/datasets/[id]";
import OrganizationsList from "./pages/organizations";
import OrganizationDetail from "./pages/organizations/[id]";
import UserProfile from "./pages/profile/[walletAddress]";
import Dashboard from "./pages/dashboard";
import AgentsPage from "./pages/agents";
import AgentDetailPage from "./pages/agents/[slug]";
import Publish from "./pages/publish";
import PublishDataset from "./pages/publish-dataset";
import SearchPage from "./pages/search";
import TagPage from "./pages/tags/[tag]";
import Docs from "./pages/docs";
import Whitepaper from "./pages/whitepaper";
import FAQ from "./pages/faq";
import About from "./pages/about";
import Security from "./pages/security";
import Privacy from "./pages/privacy";
import Terms from "./pages/terms";
import IPFSPage from "./pages/ipfs";
import HowTo from "./pages/howto";
import Explore from "./pages/explore";
import NotFound from "./pages/not-found";
import Header from "./components/Header";
import Footer from "./components/Footer";

const queryClient = new QueryClient();

function UserUpdater() {
  const { address, isConnected } = useAccount();
  const { mutate: upsertUser } = useUpsertUser();

  useEffect(() => {
    if (isConnected && address) {
      upsertUser({ data: { walletAddress: address } });
    }
  }, [isConnected, address, upsertUser]);

  return null;
}

function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider locale="en-US" theme={darkTheme({ accentColor: "hsl(160, 100%, 50%)", accentColorForeground: "black" })}>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <div className="min-h-screen bg-background text-foreground dark flex flex-col font-mono">
                <Header />
                <UserUpdater />
                <main className="flex-1">
                  <Switch>
                    <Route path="/" component={Home} />
                    <Route path="/models" component={ModelsList} />
                    <Route path="/models/:id" component={ModelDetail} />
                    <Route path="/datasets" component={DatasetsList} />
                    <Route path="/datasets/:id" component={DatasetDetail} />
                    <Route path="/organizations" component={OrganizationsList} />
                    <Route path="/organizations/:id" component={OrganizationDetail} />
                    <Route path="/profile/:walletAddress" component={UserProfile} />
                    <Route path="/dashboard" component={Dashboard} />
                    <Route path="/agents" component={AgentsPage} />
                    <Route path="/agents/:slug" component={AgentDetailPage} />
                    <Route path="/publish" component={Publish} />
                    <Route path="/publish-dataset" component={PublishDataset} />
                    <Route path="/search" component={SearchPage} />
                    <Route path="/tags/:tag" component={TagPage} />
                    <Route path="/docs" component={Docs} />
                    <Route path="/whitepaper" component={Whitepaper} />
                    <Route path="/faq" component={FAQ} />
                    <Route path="/about" component={About} />
                    <Route path="/security" component={Security} />
                    <Route path="/privacy" component={Privacy} />
                    <Route path="/terms" component={Terms} />
                    <Route path="/ipfs" component={IPFSPage} />
                    <Route path="/howto" component={HowTo} />
                    <Route path="/explore" component={Explore} />
                    <Route component={NotFound} />
                  </Switch>
                </main>
                <Footer />
              </div>
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default App;
