import { Box, Checkbox, FormControl, FormControlLabel, MenuItem, Stack, Typography } from "@mui/material";
import { useContext, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { DenseFilledTextField, SecondaryButton } from "../../../Common/StyledComponents";
import { enqueueSnackbar } from "notistack";
import { useAppDispatch } from "../../../../redux/hooks.ts";
import { send } from "../../../../api/request.ts";
import SettingForm from "../../../Pages/Setting/SettingForm";
import SizeInput from "../../../Common/SizeInput.tsx";
import { NoMarginHelperText, SettingSection, SettingSectionContent } from "../Settings";
import { SettingContext } from "../SettingWrapper";

interface ColdBackupConfig {
  enabled?: boolean;
  remote_root?: string;
  encrypt_key?: string;
  webdav_url?: string;
  webdav_username?: string;
  webdav_password?: string;
  webdav_headers?: Record<string, string>;
  webdav_insecure_tls?: boolean;
  files_per_run?: number;
  bytes_per_run?: number;
  segment_size?: number;
  include_db?: boolean;
  db_mode?: string;
  next_to_upload_blob_id?: number;
}

const Backup = () => {
  const { t } = useTranslation("dashboard");
  const dispatch = useAppDispatch();
  const { formRef, setSettings, values } = useContext(SettingContext);

  const cfg: ColdBackupConfig = useMemo(() => {
    try {
      return JSON.parse(values.cold_backup_config ?? "{}");
    } catch {
      return {};
    }
  }, [values.cold_backup_config]);

  const updateCfg = (patch: Partial<ColdBackupConfig>) => {
    const newCfg = { ...cfg, ...patch };
    setSettings({ cold_backup_config: JSON.stringify(newCfg) });
  };

  return (
    <Box component={"form"} ref={formRef} onSubmit={(e) => e.preventDefault()}>
      <Stack spacing={5}>
        <SettingSection>
          <Typography variant="h6" gutterBottom>
            {t("backup.title")}
          </Typography>
          <SettingSectionContent>
            <SecondaryButton
              sx={{ alignSelf: "flex-start" }}
              onClick={() =>
                dispatch(send("/admin/tool/coldbackup/run", { method: "POST" })).then(() =>
                  enqueueSnackbar({ message: t("backup.taskLaunched"), variant: "success" }),
                )
              }
              variant="contained"
            >
              {t("common:runNow")}
            </SecondaryButton>
            <SettingForm title={t("backup.enabled")} lgWidth={12}>
              <FormControlLabel
                control={
                  <Checkbox checked={!!cfg.enabled} onChange={(e) => updateCfg({ enabled: e.target.checked })} />
                }
                label={t("backup.enabledDes")}
              />
            </SettingForm>
            <SettingForm title={t("backup.cron")} lgWidth={6}>
              <FormControl fullWidth>
                <DenseFilledTextField
                  required
                  value={values.cron_cold_backup ?? ""}
                  onChange={(e) => setSettings({ cron_cold_backup: e.target.value })}
                />
                <NoMarginHelperText>{t("backup.cronDes")}</NoMarginHelperText>
              </FormControl>
            </SettingForm>
            <SettingForm title={t("backup.webdavUrl")} lgWidth={6}>
              <FormControl fullWidth>
                <DenseFilledTextField
                  required
                  value={cfg.webdav_url ?? ""}
                  onChange={(e) => updateCfg({ webdav_url: e.target.value })}
                />
                <NoMarginHelperText>{t("backup.webdavUrlDes")}</NoMarginHelperText>
              </FormControl>
            </SettingForm>
            <SettingForm title={t("backup.webdavAuth")} lgWidth={6}>
              <FormControl fullWidth>
                <DenseFilledTextField
                  placeholder={t("backup.username") ?? ""}
                  value={cfg.webdav_username ?? ""}
                  onChange={(e) => updateCfg({ webdav_username: e.target.value })}
                />
              </FormControl>
              <FormControl fullWidth>
                <DenseFilledTextField
                  type="password"
                  placeholder={t("backup.password") ?? ""}
                  value={cfg.webdav_password ?? ""}
                  onChange={(e) => updateCfg({ webdav_password: e.target.value })}
                />
                <NoMarginHelperText>{t("backup.webdavAuthDes")}</NoMarginHelperText>
              </FormControl>
            </SettingForm>
            <SettingForm title={t("backup.headers")} lgWidth={6}>
              <FormControl fullWidth>
                <DenseFilledTextField
                  placeholder='{"Header-Name": "Value"}'
                  value={JSON.stringify(cfg.webdav_headers ?? {})}
                  onChange={(e) => {
                    try {
                      updateCfg({ webdav_headers: JSON.parse(e.target.value || "{}") });
                    } catch {}
                  }}
                />
                <NoMarginHelperText>{t("backup.headersDes")}</NoMarginHelperText>
              </FormControl>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={!!cfg.webdav_insecure_tls}
                    onChange={(e) => updateCfg({ webdav_insecure_tls: e.target.checked })}
                  />
                }
                label={t("backup.insecureTLS")}
              />
            </SettingForm>
            <SettingForm title={t("backup.encryptKey")} lgWidth={6}>
              <FormControl fullWidth>
                <DenseFilledTextField
                  required
                  value={cfg.encrypt_key ?? ""}
                  onChange={(e) => updateCfg({ encrypt_key: e.target.value })}
                />
                <NoMarginHelperText>{t("backup.encryptKeyDes")}</NoMarginHelperText>
              </FormControl>
            </SettingForm>
            <SettingForm title={t("backup.remoteRoot")} lgWidth={6}>
              <FormControl fullWidth>
                <DenseFilledTextField
                  value={cfg.remote_root ?? ""}
                  onChange={(e) => updateCfg({ remote_root: e.target.value })}
                />
              </FormControl>
            </SettingForm>
            <SettingForm title={t("backup.filesPerRun")} lgWidth={4}>
              <FormControl fullWidth>
                <DenseFilledTextField
                  type="number"
                  value={cfg.files_per_run ?? 500}
                  onChange={(e) => updateCfg({ files_per_run: parseInt(e.target.value || "0") })}
                />
              </FormControl>
            </SettingForm>
            <SettingForm title={t("backup.bytesPerRun")} lgWidth={4}>
              <FormControl fullWidth>
                <SizeInput
                  variant={"outlined"}
                  allowZero={false}
                  required
                  value={cfg.bytes_per_run ?? 21474836480}
                  onChange={(val) => updateCfg({ bytes_per_run: val })}
                />
                <NoMarginHelperText>{t("backup.bytesPerRunDes")}</NoMarginHelperText>
              </FormControl>
            </SettingForm>
            <SettingForm title={t("backup.segmentSize")} lgWidth={4}>
              <FormControl fullWidth>
                <SizeInput
                  variant={"outlined"}
                  allowZero={false}
                  required
                  value={cfg.segment_size ?? 1073741824}
                  onChange={(val) => updateCfg({ segment_size: val })}
                />
              </FormControl>
            </SettingForm>
            <SettingForm title={t("backup.db")} lgWidth={6}>
              <FormControlLabel
                control={
                  <Checkbox checked={!!cfg.include_db} onChange={(e) => updateCfg({ include_db: e.target.checked })} />
                }
                label={t("backup.includeDB")}
              />
              <FormControl fullWidth>
                <DenseFilledTextField
                  select
                  value={cfg.db_mode ?? "sqlite"}
                  onChange={(e) => updateCfg({ db_mode: e.target.value })}
                >
                  <MenuItem value="sqlite">sqlite</MenuItem>
                  <MenuItem value="dump">dump</MenuItem>
                  <MenuItem value="skip">skip</MenuItem>
                </DenseFilledTextField>
                <NoMarginHelperText>{t("backup.dbModeDes")}</NoMarginHelperText>
              </FormControl>
            </SettingForm>
            <SettingForm title={t("backup.watermark")} lgWidth={6}>
              <FormControl fullWidth>
                <DenseFilledTextField
                  type="number"
                  value={cfg.next_to_upload_blob_id ?? 1}
                  onChange={(e) => updateCfg({ next_to_upload_blob_id: parseInt(e.target.value || "0") })}
                />
                <NoMarginHelperText>{t("backup.watermarkDes")}</NoMarginHelperText>
              </FormControl>
            </SettingForm>
          </SettingSectionContent>
        </SettingSection>
      </Stack>
    </Box>
  );
};

export default Backup;
