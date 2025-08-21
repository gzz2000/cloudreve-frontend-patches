import { Box, Button, Chip, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import { useContext, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { odMuxSyncSubaccount, odMuxToggleSubaccount } from "../../../../../api/api";
import { useAppDispatch } from "../../../../../redux/hooks";
import { StoragePolicySettingContext } from "../StoragePolicySettingWrapper";

const OdMuxSubaccounts = () => {
  const { t } = useTranslation("dashboard");
  const dispatch = useAppDispatch();
  const { values, setPolicy } = useContext(StoragePolicySettingContext);
  const initialAccounts = useMemo(() => (values.settings as any)?.od_mux_accounts ?? [], [values.settings]);
  const [accounts, setAccounts] = useState<any[]>(initialAccounts);

  const onToggle = async (sub_id: number, disabled: boolean) => {
    await dispatch(odMuxToggleSubaccount({ id: values.id, sub_id, disabled }));
    // Optimistic UI update without marking form dirty
    setAccounts((prev) => prev.map((a) => (a.id === sub_id ? { ...a, disabled } : a)));
  };

  const onSync = async (sub_id: number) => {
    await dispatch(odMuxSyncSubaccount({ id: values.id, sub_id }));
    // No immediate numbers unless we refetch; leave as-is or refetch later.
  };

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 1 }}>
        {t("policy.subaccounts")}
      </Typography>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{t("policy.subId")}</TableCell>
            <TableCell>{t("policy.email")}</TableCell>
            <TableCell align="right">{t("policy.total")}</TableCell>
            <TableCell align="right">{t("policy.used")}</TableCell>
            <TableCell align="right">{t("policy.remaining")}</TableCell>
            <TableCell>{t("policy.status")}</TableCell>
            <TableCell>{t("policy.actions")}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {accounts.map((acc: any) => (
            <TableRow key={acc.id} hover>
              <TableCell>{acc.id}</TableCell>
              <TableCell>{acc.email || ""}</TableCell>
              <TableCell align="right">{humanBytes(acc.total ?? 0)}</TableCell>
              <TableCell align="right">{humanBytes(acc.used ?? 0)}</TableCell>
              <TableCell align="right">{humanBytes(acc.remaining ?? 0)}</TableCell>
              <TableCell>
                {acc.disabled ? (
                  <Chip size="small" label={t("policy.disabled")} color="warning" />
                ) : (
                  <Chip size="small" label={t("policy.enabled")} color="success" />
                )}
              </TableCell>
              <TableCell>
                <Stack direction="row" spacing={1}>
                  <Button size="small" variant="outlined" onClick={() => onSync(acc.id)}>
                    {t("policy.sync")}
                  </Button>
                  {!acc.disabled ? (
                    <Button size="small" variant="outlined" color="warning" onClick={() => onToggle(acc.id, true)}>
                      {t("policy.disable")}
                    </Button>
                  ) : (
                    <Button size="small" variant="outlined" color="success" onClick={() => onToggle(acc.id, false)}>
                      {t("policy.enable")}
                    </Button>
                  )}
                </Stack>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
};

export default OdMuxSubaccounts;

function humanBytes(n: number): string {
  if (!n || n <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  const e = Math.floor(Math.log(n) / Math.log(1024));
  const v = n / Math.pow(1024, e);
  return `${v.toFixed(v >= 100 ? 0 : v >= 10 ? 1 : 2)} ${units[e]}`;
}
