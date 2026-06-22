import {
  Document,
  Page,
  StyleSheet,
  Text,
  View
} from "@react-pdf/renderer";
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent,
  translateRisk
} from "@/lib/formatters";
import type { ProposalPdfModel } from "@/lib/pdf/types";

const colors = {
  paper: "#F6F8FB",
  paperSoft: "#EEF3F8",
  card: "#FFFFFF",
  line: "#D8E1EC",
  text: "#0F2747",
  muted: "#5F7188",
  dark: "#071827",
  darkSoft: "#123152",
  success: "#1FA97A",
  successSoft: "#E8F8F2",
  warning: "#E3A008",
  warningSoft: "#FFF5DA",
  danger: "#D64D4D",
  dangerSoft: "#FCE7E7",
  blueSoft: "#EAF2FF"
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 28,
    paddingBottom: 46,
    paddingHorizontal: 32,
    fontFamily: "Helvetica",
    backgroundColor: colors.paper,
    color: colors.text
  },
  coverPage: {
    paddingTop: 32,
    paddingBottom: 46,
    paddingHorizontal: 32,
    fontFamily: "Helvetica",
    backgroundColor: colors.dark,
    color: "#FFFFFF"
  },
  footer: {
    position: "absolute",
    left: 32,
    right: 32,
    bottom: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.14)",
    paddingTop: 8
  },
  footerLight: {
    position: "absolute",
    left: 32,
    right: 32,
    bottom: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 8
  },
  footerBrand: {
    fontSize: 8.5,
    color: "#AFC0D1",
    letterSpacing: 0.2
  },
  footerBrandLight: {
    fontSize: 8.5,
    color: colors.muted,
    letterSpacing: 0.2
  },
  footerPage: {
    fontSize: 8.5,
    color: "#AFC0D1"
  },
  footerPageLight: {
    fontSize: 8.5,
    color: colors.muted
  },
  brandRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 26
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  mark: {
    width: 18,
    height: 18,
    borderRadius: 5,
    backgroundColor: "#1FA97A"
  },
  brandName: {
    fontSize: 14,
    fontWeight: 700,
    letterSpacing: 1.2
  },
  brandTag: {
    fontSize: 8.5,
    color: "#B6C7D8",
    letterSpacing: 1.3,
    textTransform: "uppercase"
  },
  badge: {
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.10)",
    color: "#EAF2FF",
    fontSize: 8.5,
    fontWeight: 700,
    letterSpacing: 1
  },
  badgeLight: {
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
    backgroundColor: colors.blueSoft,
    color: colors.darkSoft,
    fontSize: 8.5,
    fontWeight: 700,
    letterSpacing: 1
  },
  eyebrow: {
    fontSize: 8.5,
    fontWeight: 700,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: "#83C1FF",
    marginBottom: 8
  },
  eyebrowLight: {
    fontSize: 8.5,
    fontWeight: 700,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.success,
    marginBottom: 8
  },
  h1: {
    fontSize: 28,
    lineHeight: 1.12,
    fontWeight: 700,
    marginTop: 10
  },
  h2: {
    fontSize: 18,
    lineHeight: 1.2,
    fontWeight: 700
  },
  h3: {
    fontSize: 12,
    lineHeight: 1.25,
    fontWeight: 700
  },
  subtitle: {
    marginTop: 12,
    fontSize: 12,
    lineHeight: 1.55,
    color: "#C6D3E2",
    maxWidth: 470
  },
  subtitleLight: {
    marginTop: 12,
    fontSize: 12,
    lineHeight: 1.55,
    color: colors.muted,
    maxWidth: 470
  },
  coverLayout: {
    flexGrow: 1,
    flexDirection: "row",
    justifyContent: "space-between"
  },
  coverLeft: {
    flex: 1,
    paddingRight: 24
  },
  coverRight: {
    width: 185
  },
  coverCardGrid: {
    flexDirection: "column",
    gap: 10,
    marginTop: 22
  },
  coverStats: {
    flexDirection: "row",
    gap: 10,
    marginTop: 20
  },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    padding: 12
  },
  cardDark: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    borderRadius: 12,
    padding: 12
  },
  metricLabel: {
    fontSize: 7.5,
    textTransform: "uppercase",
    letterSpacing: 1,
    color: colors.muted,
    marginBottom: 6
  },
  metricLabelDark: {
    fontSize: 7.5,
    textTransform: "uppercase",
    letterSpacing: 1,
    color: "#B6C7D8",
    marginBottom: 6
  },
  metricValue: {
    fontSize: 16,
    fontWeight: 700,
    lineHeight: 1.15
  },
  metricValueDark: {
    fontSize: 16,
    fontWeight: 700,
    lineHeight: 1.15,
    color: "#FFFFFF"
  },
  metricSupport: {
    marginTop: 6,
    fontSize: 8.5,
    lineHeight: 1.35,
    color: colors.muted
  },
  metricSupportDark: {
    marginTop: 6,
    fontSize: 8.5,
    lineHeight: 1.35,
    color: "#D2DCE8"
  },
  grid2: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10
  },
  grid3: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 8
  },
  grid5: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 8
  },
  twoCol: {
    width: "49%"
  },
  threeCol: {
    width: "32%"
  },
  fullCol: {
    width: "100%"
  },
  sectionHeader: {
    marginBottom: 14
  },
  sectionKicker: {
    fontSize: 8.5,
    fontWeight: 700,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.success,
    marginBottom: 6
  },
  sectionKickerWarn: {
    fontSize: 8.5,
    fontWeight: 700,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.warning,
    marginBottom: 6
  },
  sectionSub: {
    fontSize: 9.5,
    color: colors.muted,
    lineHeight: 1.4,
    maxWidth: 330
  },
  circle: {
    width: 126,
    height: 126,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: "rgba(31,169,122,0.28)",
    backgroundColor: colors.successSoft,
    alignItems: "center",
    justifyContent: "center"
  },
  circleLabel: {
    fontSize: 8.5,
    textTransform: "uppercase",
    letterSpacing: 1.1,
    color: colors.success,
    fontWeight: 700
  },
  circleValue: {
    fontSize: 28,
    fontWeight: 700,
    marginTop: 6
  },
  circleSupport: {
    fontSize: 8.5,
    color: colors.muted
  },
  infoBox: {
    marginTop: 12,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "#FFF"
  },
  infoText: {
    fontSize: 9.5,
    lineHeight: 1.45,
    color: colors.muted
  },
  pill: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.blueSoft,
    color: colors.darkSoft,
    fontSize: 8.5,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.9
  },
  pillWarn: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.warningSoft,
    color: "#7E5200",
    fontSize: 8.5,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.9
  },
  pillDanger: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.dangerSoft,
    color: "#9A2E2E",
    fontSize: 8.5,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.9
  },
  list: {
    marginTop: 8,
    gap: 6
  },
  listItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6
  },
  dot: {
    width: 5,
    height: 5,
    marginTop: 4,
    borderRadius: 999,
    backgroundColor: colors.success
  },
  dotWarn: {
    width: 5,
    height: 5,
    marginTop: 4,
    borderRadius: 999,
    backgroundColor: colors.warning
  },
  dotDanger: {
    width: 5,
    height: 5,
    marginTop: 4,
    borderRadius: 999,
    backgroundColor: colors.danger
  },
  listText: {
    flex: 1,
    fontSize: 9,
    lineHeight: 1.45,
    color: colors.text
  },
  listTextMuted: {
    flex: 1,
    fontSize: 9,
    lineHeight: 1.45,
    color: colors.muted
  },
  smallText: {
    fontSize: 8.5,
    lineHeight: 1.4,
    color: colors.muted
  },
  architectureNode: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    backgroundColor: "#FFF",
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: "center"
  },
  architectureNodePrimary: {
    borderWidth: 1,
    borderColor: "rgba(31,169,122,0.25)",
    borderRadius: 12,
    backgroundColor: colors.successSoft,
    paddingVertical: 12,
    paddingHorizontal: 12,
    alignItems: "center"
  },
  arrow: {
    alignItems: "center",
    paddingVertical: 4
  },
  arrowText: {
    fontSize: 18,
    color: colors.success,
    fontWeight: 700
  },
  stepsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10
  },
  stepCard: {
    width: "49%",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    backgroundColor: "#FFF",
    padding: 12
  },
  stepNumber: {
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundColor: colors.darkSoft,
    color: "#FFF",
    fontSize: 9,
    fontWeight: 700,
    textAlign: "center",
    paddingTop: 5
  },
  timelineGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10
  },
  timelineCard: {
    width: "49%",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    backgroundColor: "#FFF",
    padding: 12,
    minHeight: 100
  },
  riskStrip: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "#FFF"
  },
  riskStripWarn: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(227,160,8,0.30)",
    backgroundColor: colors.warningSoft
  },
  disclaimerBox: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "#FFF"
  },
  disclaimerBoxDark: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    backgroundColor: "rgba(255,255,255,0.06)"
  }
});

export function ProposalDocument({ model }: { model: ProposalPdfModel }) {
  return (
    <Document
      title={`Proposta Comercial - ${model.payload.leadInfo.companyName}`}
      author="Soberior"
      creator="Soberior - Engenharia de Dados e Soberania Digital"
      producer="Soberior - Engenharia de Dados e Soberania Digital"
      language="pt-BR"
    >
      <CoverPage model={model} />
      <ExecutiveSummaryPage model={model} />
      <FinancialPage model={model} />
      <AuditPage model={model} />
      <ImpactPage model={model} />
      <ArchitecturePage />
      <ScopePage />
      <RoadmapPage />
      <InvestmentPage />
      <DisclaimerPage />
    </Document>
  );
}

function CoverPage({ model }: { model: ProposalPdfModel }) {
  return (
    <Page size="A4" style={styles.coverPage}>
      <View style={styles.brandRow}>
        <View>
          <View style={styles.brand}>
            <View style={styles.mark} />
            <Text style={styles.brandName}>SOBERIOR</Text>
          </View>
          <Text style={styles.brandTag}>Attribution Loss Platform</Text>
        </View>
        <Text style={styles.badge}>Proposta Comercial</Text>
      </View>

      <View style={styles.coverLayout}>
        <View style={styles.coverLeft}>
          <Text style={styles.eyebrow}>Diagnostico Executivo de Tracking e Atribuicao</Text>
          <Text style={styles.h1}>
            Proposta Comercial - Implementacao de Tracking Server-Side e
            Governanca de Dados
          </Text>
          <Text style={styles.subtitle}>
            Plano de melhoria da qualidade dos dados, atribuicao e sinais para
            plataformas de midia.
          </Text>

          <View style={styles.coverStats}>
            <View style={[styles.cardDark, { flex: 1 }]}>
              <Text style={styles.metricLabelDark}>Cliente</Text>
              <Text style={styles.metricValueDark}>{model.payload.leadInfo.companyName}</Text>
            </View>
            <View style={[styles.cardDark, { flex: 1 }]}>
              <Text style={styles.metricLabelDark}>Site</Text>
              <Text style={styles.metricValueDark}>
                {model.payload.leadInfo.website || "Nao informado"}
              </Text>
            </View>
          </View>

          <View style={{ marginTop: 12, maxWidth: 360 }}>
            <View style={styles.cardDark}>
              <Text style={styles.metricLabelDark}>Data</Text>
              <Text style={styles.metricValueDark}>
                {formatDate(new Date(model.generatedAt))}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.coverRight}>
          <View style={styles.coverCardGrid}>
            <StatCardDark label="Data Visibility Index" value={`${model.visibilityIndex}/100`} />
            <StatCardDark
              label="Receita Possivelmente Invisivel"
              value={formatCurrency(model.projection.potentiallyInvisibleRevenue)}
            />
            <StatCardDark label="Potencial de Recuperacao" value={formatCurrency(model.projection.probableRecoveryPotential)} />
            <StatCardDark label="Prioridade" value={model.priority} />
          </View>
        </View>
      </View>

      <Footer dark pageTitle="Capa" />
    </Page>
  );
}

function ExecutiveSummaryPage({ model }: { model: ProposalPdfModel }) {
  return (
    <Page size="A4" style={styles.page}>
      <SectionHeader
        title="Resumo Executivo"
        subtitle="O que este diagnostico sinaliza para a operacao"
      />

      <View style={styles.grid2}>
        <KpiCard
          label="Data Visibility Index"
          value={`${model.visibilityIndex}/100`}
          helper={visibilityMessage(model.visibilityIndex)}
          accent="success"
        />
        <KpiCard
          label="Receita Possivelmente Invisivel"
          value={formatCurrency(model.projection.potentiallyInvisibleRevenue)}
          helper="Estimativa de receita que pode nao estar sendo corretamente atribuida."
          accent="success"
        />
        <KpiCard
          label="Potencial de Recuperacao"
          value={formatCurrency(model.projection.probableRecoveryPotential)}
          helper="Cenario provavel para melhoria de mensuracao e atribuicao."
          accent="warning"
        />
        <KpiCard
          label="Prioridade de Implementacao"
          value={model.priority}
          helper="Classificacao executiva para orientar a proxima etapa."
          accent={model.priority === "Critica" || model.priority === "Alta" ? "danger" : "success"}
        />
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          O diagnostico indica oportunidades para melhorar a confiabilidade dos
          dados enviados para Meta, Google, GA4 e demais plataformas.
        </Text>
      </View>

      <View style={[styles.grid3, { marginTop: 12 }]}>
        <MiniMetricCard label="Índice de Maturidade de Dados" value={`${model.scores?.trackingMaturityScore ?? 0}/100`} />
        <MiniMetricCard label="Índice de Risco de Perda de Visibilidade" value={`${model.scores?.attributionLossScore ?? 0}/100`} />
        <MiniMetricCard label="Potencial de Evolução da Infraestrutura de Dados" value={`${model.scores?.serverSideOpportunityScore ?? 0}/100`} />
      </View>

      <Footer pageTitle="Resumo executivo" />
    </Page>
  );
}

function FinancialPage({ model }: { model: ProposalPdfModel }) {
  return (
    <Page size="A4" style={styles.page}>
      <SectionHeader
        title="Diagnostico Financeiro"
        subtitle="Estimativas para orientar decisao, nao prometer resultado"
      />

      <View style={styles.grid3}>
        <MiniMetricCard label="Receita mensal" value={formatCurrency(model.projection.monthlyRevenue)} />
        <MiniMetricCard label="Investimento em midia" value={formatCurrency(model.projection.totalMonthlySpend)} />
        <MiniMetricCard label="Conversoes mensais" value={formatNumber(model.projection.monthlyConversions)} />
        <MiniMetricCard
          label="Conversoes potencialmente subatribuidas"
          value={formatNumber(model.projection.potentiallySubattributedConversions)}
        />
        <MiniMetricCard
          label="Receita possivelmente invisivel"
          value={formatCurrency(model.projection.potentiallyInvisibleRevenue)}
        />
      </View>

      <View style={[styles.grid3, { marginTop: 12 }]}>
        <RecoveryCard
          label="Conservador"
          rate={model.projection.conservativeRecoveryRate}
          value={model.projection.conservativeRecoveryPotential}
          accent="success"
        />
        <RecoveryCard
          label="Provavel"
          rate={model.projection.probableRecoveryRate}
          value={model.projection.probableRecoveryPotential}
          accent="warning"
        />
        <RecoveryCard
          label="Otimista"
          rate={model.projection.optimisticRecoveryRate}
          value={model.projection.optimisticRecoveryPotential}
          accent="danger"
        />
      </View>

      <View style={[styles.riskStripWarn, { marginTop: 14 }]}>
        <Text style={styles.smallText}>
          Essas estimativas nao representam garantia de aumento de receita, mas
          indicam potencial de recuperacao de atribuicao e melhoria de mensuracao.
        </Text>
      </View>

      <Footer pageTitle="Diagnostico financeiro" />
    </Page>
  );
}

function AuditPage({ model }: { model: ProposalPdfModel }) {
  return (
    <Page size="A4" style={styles.page}>
      <SectionHeader
        title="Auditoria Tecnica"
        subtitle="O que a leitura inicial encontrou no site"
      />

      <View style={styles.grid2}>
        <AuditListCard title="Tags encontradas" items={model.payload.auditResult.detectedTags} tone="success" />
        <AuditListCard title="Tags ausentes" items={model.payload.auditResult.missingTags} tone="warning" />
        <AuditListCard title="Riscos tecnicos" items={model.payload.auditResult.risks} tone="warning" />
        <AuditListCard
          title="Evidencias principais"
          items={model.payload.auditResult.evidences.map((evidence) => `${evidence.label}: ${evidence.description}`)}
          tone="success"
        />
      </View>

      <View style={[styles.grid2, { marginTop: 12 }]}>
        <MiniMetricCard label="Risco de checkout" value={translateRisk(model.payload.auditResult.checkoutRisk)} />
        <MiniMetricCard label="Risco de consentimento" value={translateRisk(model.payload.auditResult.consentRisk)} />
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>{model.payload.auditResult.technicalSummary}</Text>
      </View>

      <Footer pageTitle="Auditoria tecnica" />
    </Page>
  );
}

function ImpactPage({ model }: { model: ProposalPdfModel }) {
  const impactCards = buildImpactCards(model);

  return (
    <Page size="A4" style={styles.page}>
      <SectionHeader
        title="Impacto no Marketing"
        subtitle="Como isso afeta suas campanhas"
      />

      <View style={styles.grid2}>
        {impactCards.map((card, index) => (
          <ImpactCard key={card.title} card={card} fullWidth={index === 4} />
        ))}
      </View>

      <Footer pageTitle="Impacto no marketing" />
    </Page>
  );
}

function ArchitecturePage() {
  return (
    <Page size="A4" style={styles.page}>
      <SectionHeader
        title="Arquitetura Recomendada"
        subtitle="Server-side como camada de governanca para dados de marketing"
      />

      <View style={{ marginTop: 8 }}>
        <View style={styles.architectureNode}><Text style={styles.h3}>Usuario</Text></View>
        <View style={styles.arrow}><Text style={styles.arrowText}>↓</Text></View>
        <View style={styles.architectureNode}><Text style={styles.h3}>Website</Text></View>
        <View style={styles.arrow}><Text style={styles.arrowText}>↓</Text></View>
        <View style={styles.architectureNode}><Text style={styles.h3}>GTM Web ou JS custom</Text></View>
        <View style={styles.arrow}><Text style={styles.arrowText}>↓</Text></View>
        <View style={styles.architectureNodePrimary}><Text style={styles.h3}>Camada Server-Side</Text></View>
        <View style={styles.arrow}><Text style={styles.arrowText}>↓</Text></View>
        <View style={styles.architectureNode}>
          <Text style={styles.h3}>GA4 | Meta CAPI | Google Ads | TikTok | CRM</Text>
        </View>
      </View>

      <View style={[styles.grid3, { marginTop: 16 }]}>
        <BenefitCard text="Reduz dependencia exclusiva do navegador" />
        <BenefitCard text="Centraliza e qualifica eventos" />
        <BenefitCard text="Melhora governanca, privacidade e qualidade de dados" />
      </View>

      <Footer pageTitle="Arquitetura recomendada" />
    </Page>
  );
}

function ScopePage() {
  const scope = [
    "Setup Server-Side GTM",
    "Dominio first-party",
    "Meta CAPI + deduplicacao",
    "Google Enhanced Conversions",
    "GA4 server-side",
    "Consent Mode V2",
    "Integracao CRM/backend",
    "QA, testes e monitoramento"
  ];

  return (
    <Page size="A4" style={styles.page}>
      <SectionHeader
        title="Escopo do Projeto"
        subtitle="Projeto orientado a qualidade de sinal, governanca e decisao de midia"
      />

      <View style={styles.stepsGrid}>
        {scope.map((item, index) => (
          <View key={item} style={styles.stepCard} wrap={false}>
            <Text style={styles.stepNumber}>{index + 1}</Text>
            <Text style={[styles.h3, { marginTop: 8 }]}>{item}</Text>
          </View>
        ))}
      </View>

      <Footer pageTitle="Escopo do projeto" />
    </Page>
  );
}

function RoadmapPage() {
  const weeks = [
    { week: "Semana 1", description: "Diagnostico tecnico e arquitetura" },
    { week: "Semana 2", description: "Configuracao sGTM, dominio e tags principais" },
    { week: "Semana 3", description: "CAPI, Enhanced Conversions, Consent Mode e deduplicacao" },
    { week: "Semana 4", description: "Validacao, QA, monitoramento e handover" }
  ];

  return (
    <Page size="A4" style={styles.page}>
      <SectionHeader
        title="Roadmap de Implementacao"
        subtitle="Plano sugerido para sair do diagnostico para operacao monitorada"
      />

      <View style={styles.timelineGrid}>
        {weeks.map((item, index) => (
          <View key={item.week} style={styles.timelineCard} wrap={false}>
            <Text style={styles.stepNumber}>{index + 1}</Text>
            <Text style={[styles.h3, { marginTop: 8 }]}>{item.week}</Text>
            <Text style={[styles.smallText, { marginTop: 8 }]}>{item.description}</Text>
          </View>
        ))}
      </View>

      <Footer pageTitle="Roadmap" />
    </Page>
  );
}

function InvestmentPage() {
  return (
    <Page size="A4" style={styles.page}>
      <SectionHeader
        title="Investimento e Proximos Passos"
        subtitle="Valores finais devem ser preenchidos apos validacao de escopo"
      />

      <View style={styles.grid3}>
        <MiniMetricCard label="Setup" value="R$ XX.XXX" />
        <MiniMetricCard label="Mensalidade de monitoramento" value="R$ X.XXX" />
        <MiniMetricCard label="Prazo estimado" value="XX dias" />
      </View>

      <View style={{ marginTop: 14 }}>
        <Text style={styles.h2}>Proximos passos</Text>
        <View style={styles.list}>
          {[
            "Aprovacao da proposta",
            "Acesso as plataformas",
            "Kickoff tecnico",
            "Implementacao",
            "Validacao dos eventos"
          ].map((item, index) => (
            <View key={item} style={styles.listItem}>
              <View style={styles.dot} />
              <Text style={styles.listText}>
                {index + 1}. {item}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.infoBox, { marginTop: 14 }]}>
        <Text style={styles.smallText}>
          O escopo e o investimento final podem variar conforme acessos,
          complexidade do stack e disponibilidade de dados no ambiente do
          cliente.
        </Text>
      </View>

      <Footer pageTitle="Investimento e proximos passos" />
    </Page>
  );
}

function DisclaimerPage() {
  return (
    <Page size="A4" style={styles.page}>
      <SectionHeader
        title="Premissas, limites e governanca"
        subtitle="Disclaimer obrigatorio e limites do projeto"
      />

      <View style={styles.disclaimerBox}>
        <Text style={styles.h3}>Disclaimer obrigatorio</Text>
        <Text style={[styles.smallText, { marginTop: 10 }]}>
          As estimativas apresentadas sao projecoes de perda de atribuicao e
          qualidade de dados. Nao representam garantia de aumento de vendas,
          ROAS ou receita.
        </Text>
        <Text style={[styles.smallText, { marginTop: 10 }]}>
          Todas as implementacoes devem respeitar LGPD, consentimento do
          usuario, minimizacao de dados e politicas das plataformas.
        </Text>
      </View>

      <View style={[styles.grid2, { marginTop: 14 }]}>
        <RiskCard text="As estimativas dependem da qualidade dos dados informados e da auditoria inicial." tone="warning" />
        <RiskCard text="Eventos server-side devem respeitar consentimento, minimizacao e politicas das plataformas." tone="danger" />
        <RiskCard text="A validacao final deve ocorrer em Events Manager, Google Ads, GA4 e ferramentas de QA." tone="warning" />
        <RiskCard text="A proposta comercial final pode variar conforme acessos, stack e complexidade do ambiente." tone="danger" />
      </View>

      <Footer pageTitle="Disclaimer" />
    </Page>
  );
}

function SectionHeader({
  title,
  subtitle
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.eyebrowLight}>Soberior</Text>
      <Text style={styles.h2}>{title}</Text>
      <Text style={styles.sectionSub}>{subtitle}</Text>
    </View>
  );
}

function Footer({ pageTitle, dark = false }: { pageTitle: string; dark?: boolean }) {
  return (
    <View style={dark ? styles.footer : styles.footerLight} fixed>
      <Text style={dark ? styles.footerBrand : styles.footerBrandLight}>
        Soberior · Attribution Loss Platform · {pageTitle}
      </Text>
      <Text
        style={dark ? styles.footerPage : styles.footerPageLight}
        render={({ pageNumber, totalPages }) => `${pageNumber}/${totalPages}`}
      />
    </View>
  );
}

function StatCardDark({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.cardDark}>
      <Text style={styles.metricLabelDark}>{label}</Text>
      <Text style={styles.metricValueDark}>{value}</Text>
    </View>
  );
}

function KpiCard({
  label,
  value,
  helper,
  accent
}: {
  label: string;
  value: string;
  helper: string;
  accent: "success" | "warning" | "danger";
}) {
  const accentStyles =
    accent === "warning"
      ? { label: styles.pillWarn }
      : accent === "danger"
        ? { label: styles.pillDanger }
        : { label: styles.pill };

  return (
    <View style={[styles.card, styles.twoCol]}>
      <Text style={accentStyles.label}>{label}</Text>
      <Text style={[styles.metricValue, { marginTop: 8 }]}>{value}</Text>
      <Text style={styles.metricSupport}>{helper}</Text>
    </View>
  );
}

function MiniMetricCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={[styles.card, styles.threeCol]}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
    </View>
  );
}

function RecoveryCard({
  label,
  rate,
  value,
  accent
}: {
  label: string;
  rate: number;
  value: number;
  accent: "success" | "warning" | "danger";
}) {
  const pillStyle =
    accent === "warning"
      ? styles.pillWarn
      : accent === "danger"
        ? styles.pillDanger
        : styles.pill;

  return (
    <View style={[styles.card, styles.threeCol]}>
      <Text style={pillStyle}>{label}</Text>
      <Text style={[styles.metricValue, { marginTop: 8 }]}>{formatCurrency(value)}</Text>
      <Text style={styles.metricSupport}>{formatPercent(rate)} do valor possivelmente invisivel</Text>
    </View>
  );
}

function AuditListCard({
  title,
  items,
  tone
}: {
  title: string;
  items: string[];
  tone: "success" | "warning";
}) {
  const dots = tone === "warning" ? styles.dotWarn : styles.dot;
  const pill = tone === "warning" ? styles.pillWarn : styles.pill;
  const safeItems = items.length ? items.slice(0, 5) : ["Nao identificado na leitura inicial."];

  return (
    <View style={[styles.card, styles.twoCol]}>
      <Text style={pill}>{title}</Text>
      <View style={styles.list}>
        {safeItems.map((item) => (
          <View key={item} style={styles.listItem}>
            <View style={dots} />
            <Text style={styles.listTextMuted}>{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function ImpactCard({
  card,
  fullWidth
}: {
  card: { title: string; problem: string; impact: string; recommendation: string; tone: "success" | "warning" | "danger" };
  fullWidth: boolean;
}) {
  const pill =
    card.tone === "warning"
      ? styles.pillWarn
      : card.tone === "danger"
        ? styles.pillDanger
        : styles.pill;

  return (
    <View style={[styles.card, fullWidth ? styles.fullCol : styles.twoCol, { marginBottom: 10 }]}>
      <Text style={pill}>{card.title}</Text>
      <Text style={[styles.metricLabel, { marginTop: 8 }]}>Problema provavel</Text>
      <Text style={styles.smallText}>{card.problem}</Text>
      <Text style={[styles.metricLabel, { marginTop: 8 }]}>Impacto</Text>
      <Text style={styles.smallText}>{card.impact}</Text>
      <Text style={[styles.metricLabel, { marginTop: 8 }]}>Recomendacao</Text>
      <Text style={styles.smallText}>{card.recommendation}</Text>
    </View>
  );
}

function BenefitCard({ text }: { text: string }) {
  return (
    <View style={[styles.card, styles.threeCol]}>
      <View style={styles.listItem}>
        <View style={styles.dot} />
        <Text style={styles.listText}>{text}</Text>
      </View>
    </View>
  );
}

function RiskCard({ text, tone }: { text: string; tone: "warning" | "danger" }) {
  return (
    <View
      style={[
        styles.riskStrip,
        styles.twoCol,
        tone === "warning"
          ? styles.riskStripWarn
          : {
              borderColor: "rgba(214,77,77,0.30)",
              backgroundColor: colors.dangerSoft
            }
      ]}
    >
      <View style={styles.listItem}>
        <View style={tone === "warning" ? styles.dotWarn : styles.dotDanger} />
        <Text style={styles.listTextMuted}>{text}</Text>
      </View>
    </View>
  );
}

function buildImpactCards(model: ProposalPdfModel) {
  return [
    {
      title: "Meta Ads",
      problem: model.payload.trackingInfo.usesMetaCapi
        ? "Base existente, mas ainda exige QA de consistencia e deduplicacao."
        : "Camada server-side nao confirmada; a Meta pode receber menos sinais qualificados.",
      impact: "Menor qualidade de sinal, menor match e possivel subatribuicao de eventos importantes.",
      recommendation: "Melhorar a qualidade dos sinais enviados para Meta.",
      tone: model.payload.trackingInfo.usesMetaCapi ? "success" : "danger"
    },
    {
      title: "Google Ads",
      problem: model.payload.trackingInfo.usesEnhancedConversions
        ? "Base de matching existe, mas exige validacao de consentimento."
        : "O Google pode estar recebendo menos sinais qualificados para conversao.",
      impact: "Menor qualidade de conversoes e lances inteligentes menos alimentados.",
      recommendation: "Melhorar conversoes qualificadas e validar governanca de consentimento.",
      tone: model.payload.trackingInfo.usesEnhancedConversions ? "success" : "warning"
    },
    {
      title: "GA4",
      problem: model.payload.trackingInfo.usesGa4
        ? "Eventos podem existir, mas precisam de consistencia entre navegador e camada de dados."
        : "Sem GA4 confiavel, a leitura executiva de funil fica limitada.",
      impact: "Relatorios incompletos ou inconsistentes para tomada de decisao executiva.",
      recommendation: "Validar eventos-chave e consistencia da mensuracao.",
      tone: model.payload.trackingInfo.usesGa4 ? "success" : "danger"
    },
    {
      title: "TikTok",
      problem: model.payload.trackingInfo.usesTiktokEventsApi
        ? "A integracao de eventos aumenta resiliencia, mas exige QA de funil."
        : "Campanhas TikTok podem depender demais do navegador.",
      impact: "Publicos e eventos podem ficar menos confiaveis em volume alto.",
      recommendation: "Avaliar melhoria de sinais TikTok se houver investimento relevante.",
      tone: model.payload.trackingInfo.usesTiktokEventsApi ? "success" : "warning"
    },
    {
      title: "CRM/Backend",
      problem: model.payload.trackingInfo.usesCrm
        ? "Ha potencial para matching avancado e eventos de maior qualidade."
        : "Sem CRM, parte do enriquecimento e reconciliacao fica limitada.",
      impact: "Melhor ou pior capacidade de fechar o ciclo entre midia, lead e venda.",
      recommendation: "Conectar CRM/backend a governanca de dados de marketing.",
      tone: model.payload.trackingInfo.usesCrm ? "success" : "danger"
    }
  ];
}

function visibilityMessage(score: number) {
  if (score <= 39) {
    return "Baixa visibilidade dos dados de marketing.";
  }

  if (score <= 69) {
    return "Visibilidade parcial e risco relevante de perda de atribuicao.";
  }

  if (score <= 84) {
    return "Boa base, com oportunidades claras de melhoria.";
  }

  return "Alta maturidade, com oportunidades pontuais de otimizacao.";
}
