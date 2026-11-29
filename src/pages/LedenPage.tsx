import { useMemberShopCounts } from "@/hooks/useMemberShopNetwork";
import { memberShopSummary } from "@/lib/memberShopSummary";
import BcdHeroBanner from "@/components/BcdHeroBanner";
import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "@/lib/router-compat";
import { Users, UserMinus, Store, UserPlus } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import MemberFilters from "@/components/MemberFilters";
import MemberTable from "@/components/MemberTable";
import CoffeeshopTable from "@/components/CoffeeshopTable";
import ExportButton from "@/components/ExportButton";
import MailingExportButton from "@/components/MailingExportButton";
import NewMemberDialog from "@/components/NewMemberDialog";
import { useMembers } from "@/hooks/useMembers";
import { useMembersData } from "@/contexts/MembersDataContext";

import { useMergedMembers } from "@/hooks/useMemberEdits";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LoadingSpinner from "@/components/LoadingSpinner";

type ViewTab = "leden" | "leads" | "coffeeshops" | "meerdere";

const LedenPage = () => {
  const { isAdmin, isInhuur, isBoard } = useAuth();
  const canSeeMultiple = isAdmin || isBoard;
  const shopCounts = useMemberShopCounts();
  const canSeeLeads = isAdmin || isInhuur;
  const { isLoading: dataLoading, isError: dataError, refetch } = useMembersData();
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [showArchived, setShowArchived] = useState(false);
  const [activeTab, setActiveTab] = useState<ViewTab>(
    tabParam === "meerdere" && canSeeMultiple ? "meerdere" : tabParam === "coffeeshops"
      ? "coffeeshops"
      : tabParam === "leads" && canSeeLeads
      ? "leads"
      : "leden"
  );

  useEffect(() => {
    if (tabParam === "meerdere") setActiveTab(canSeeMultiple ? "meerdere" : "leden");
    else if (tabParam === "coffeeshops") setActiveTab("coffeeshops");
    else if (tabParam === "leads") setActiveTab(canSeeLeads ? "leads" : "leden");
    else if (tabParam === "leden") setActiveTab("leden");
  }, [tabParam, canSeeLeads, canSeeMultiple]);
  const visibleTab = activeTab === "meerdere" && !canSeeMultiple ? "leden" : activeTab === "leads" && !canSeeLeads ? "leden" : activeTab;
  const {
    searchQuery, setSearchQuery,
    filterCity, setFilterCity,
    filterStadsdeel, setFilterStadsdeel,
    filterJaren, setFilterJaren,
    filterExperiment, setFilterExperiment,
    cities, stadsdelen,
    hasActiveFilters,
    searchedMembers,
    clearFilters,
    allMembers,
    activeLeadIds,
  } = useMembers();

  const mergedSearched = searchedMembers;

  const { rawOldMembers } = useMembersData();
  const { members: archivedMembers } = useMergedMembers(rawOldMembers);

  const leadIdSet = useMemo(() => activeLeadIds, [activeLeadIds]);

  const totalLocations = useMemo(
    () => mergedSearched.filter((m) => canSeeLeads || !leadIdSet.has(m.id)).reduce((sum, m) => sum + m.aantalLocaties, 0),
    [mergedSearched, canSeeLeads, leadIdSet]
  );

  const ledenOnly = useMemo(
    () => mergedSearched.filter((m) => !leadIdSet.has(m.id)),
    [mergedSearched, leadIdSet]
  );
  const meerdereShops = useMemo(() => ledenOnly.filter(m => memberShopSummary(m).meerdere || (shopCounts.data?.[m.id] ?? 0) > 1), [ledenOnly, shopCounts.data]);
  const leadsOnly = useMemo(
    () => mergedSearched.filter((m) => leadIdSet.has(m.id)),
    [mergedSearched, leadIdSet]
  );

  const subtitle = showArchived
    ? `${archivedMembers.length} oud-leden`
    : visibleTab === "meerdere" ? (shopCounts.isPending ? "Shopkoppelingen laden…" : shopCounts.isError ? "Overzicht niet volledig geladen" : `${meerdereShops.length} leden met meerdere shops`) : visibleTab === "coffeeshops"
    ? `${totalLocations} coffeeshops`
    : visibleTab === "leads"
    ? `${leadsOnly.length} leads`
    : `${ledenOnly.length} leden`;

  if (dataLoading) {
    return (
      <div className="p-4 sm:p-6">
        <LoadingSpinner message="Ledenbestand laden..." />
      </div>
    );
  }

  if (dataError) return (
    <div className="p-4 sm:p-6 space-y-3">
      <p role="alert">Het ledenbestand kon niet volledig worden geladen.</p>
      <Button variant="outline" onClick={refetch}>Opnieuw proberen</Button>
    </div>
  );

  return (
    <div className="w-full max-w-full min-w-0 p-4 sm:p-6 space-y-4 overflow-x-hidden">
      <BcdHeroBanner
        title={
          showArchived
            ? "Oud-leden"
            : visibleTab === "leden"
            ? "Ledenbestand"
            : visibleTab === "leads"
            ? "Leads"
            : "Coffeeshopbestand"
        }
        subtitle={subtitle}
      />
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div />
          <Button
            variant={showArchived ? "default" : "outline"}
            size="sm"
            className="gap-1.5 shrink-0"
            onClick={() => setShowArchived(!showArchived)}
          >
            {showArchived ? (
              <><Users size={14} /> <span className="hidden sm:inline">Actieve leden</span><span className="sm:hidden">Actief</span></>
            ) : (
              <><UserMinus size={14} /> Oud-leden ({archivedMembers.length})</>
            )}
          </Button>
        </div>
        {!showArchived && isAdmin && (
          <div className="flex items-center gap-2 flex-wrap">
            <ExportButton />
            <MailingExportButton members={mergedSearched} />
            <NewMemberDialog type={visibleTab === "leads" ? "lead" : "member"} />
          </div>
        )}
      </div>

      {!showArchived && (
        <>
          <Tabs
            value={visibleTab}
            onValueChange={(v) => setActiveTab(v as ViewTab)}
            className="w-full max-w-full min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <TabsList className="w-max">
              <TabsTrigger value="leden" className="gap-1.5">
                <Users size={14} />
                Leden ({ledenOnly.length})
              </TabsTrigger>
              {canSeeLeads && (
                <TabsTrigger value="leads" className="gap-1.5">
                  <UserPlus size={14} />
                  Leads ({leadsOnly.length})
                </TabsTrigger>
              )}
              {canSeeMultiple && <TabsTrigger value="meerdere" className="gap-1.5"><Store size={14} /> Meerdere shops{shopCounts.isSuccess ? ` (${meerdereShops.length})` : ""}</TabsTrigger>}
              <TabsTrigger value="coffeeshops" className="gap-1.5">
                <Store size={14} />
                Coffeeshops ({totalLocations})
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full max-w-full min-w-0">
              <SearchBar value={searchQuery} onChange={setSearchQuery} />
              <MemberFilters
                cities={cities}
                stadsdelen={stadsdelen}
                selectedCity={filterCity}
                selectedStadsdeel={filterStadsdeel}
                selectedJaren={filterJaren}
                onCityChange={setFilterCity}
                onStadsdeelChange={setFilterStadsdeel}
                onJarenChange={setFilterJaren}
                experimentOnly={filterExperiment}
                onExperimentChange={setFilterExperiment}
                onClear={clearFilters}
                hasActiveFilters={hasActiveFilters}
              />
          </div>
        </>
      )}

      {showArchived ? (
        archivedMembers.length > 0 ? (
          <MemberTable members={archivedMembers} />
        ) : (
          <div className="bg-card rounded-lg border border-border p-12 text-center">
            <UserMinus size={40} className="mx-auto text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground font-medium">Geen oud-leden</p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              Oud-leden verschijnen hier wanneer ze worden gearchiveerd vanuit een lidpagina.
            </p>
          </div>
        )
      ) : visibleTab === "leden" ? (
        <MemberTable members={ledenOnly} />
      ) : visibleTab === "meerdere" ? (
        <div className="space-y-3"><p className="text-sm text-muted-foreground">Leden met meerdere vastgelegde of opgegeven vestigingen, of meerdere bevestigde shopkoppelingen. Open een lid om de shops en zakelijke verbanden te bekijken.</p>{shopCounts.isPending ? <LoadingSpinner message="Shopkoppelingen laden…" /> : shopCounts.isError ? <div role="alert"><p>Het overzicht met meerdere shops kon niet volledig worden geladen.</p><Button variant="outline" onClick={()=>void shopCounts.refetch()}>Opnieuw proberen</Button></div> : <MemberTable members={meerdereShops} shopCounts={shopCounts.data} />}</div>
      ) : visibleTab === "leads" ? (
        <MemberTable members={leadsOnly} />
      ) : (
        <CoffeeshopTable members={canSeeLeads ? mergedSearched : ledenOnly} leadIds={leadIdSet} />
      )}
    </div>
  );
};

export default LedenPage;
