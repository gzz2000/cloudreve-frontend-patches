import { Container } from "@mui/material";
import { useTranslation } from "react-i18next";
import PageContainer from "../../Pages/PageContainer";
import PageHeader from "../../Pages/PageHeader";
import SettingsWrapper from "../Settings/SettingWrapper";
import BackupSection from "../Settings/Backup/Backup";

const BackupPage = () => {
  const { t } = useTranslation();

  return (
    <PageContainer>
      <Container maxWidth="xl">
        <PageHeader title={t("dashboard:nav.backup")} />
        <SettingsWrapper settings={["cold_backup_config", "cron_cold_backup"]}>
          <BackupSection />
        </SettingsWrapper>
      </Container>
    </PageContainer>
  );
};

export default BackupPage;
