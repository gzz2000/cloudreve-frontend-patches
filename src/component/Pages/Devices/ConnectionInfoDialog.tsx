import { useTranslation } from "react-i18next";
import { DialogContent, DialogProps, FilledInput, IconButton, InputAdornment, InputLabel, Stack } from "@mui/material";
import { useAppDispatch } from "../../../redux/hooks.ts";
import DraggableDialog from "../../Dialogs/DraggableDialog.tsx";
import { DavAccount } from "../../../api/setting.ts";
import FormControl from "@mui/material/FormControl";
import CopyOutlined from "../../Icons/CopyOutlined.tsx";
import { copyToClipboard } from "../../../util";
import SessionManager from "../../../session";

export interface ConnectionInfoDialogProps extends DialogProps {
  account?: DavAccount;
}

const InfoTextField = ({ label, value }: { label: string; value: string }) => {
  return (
    <FormControl variant="filled">
      <InputLabel>{label}</InputLabel>
      <FilledInput
        sx={{
          "&.MuiFilledInput-root": {
            paddingRight: "20px",
          },
        }}
        value={value}
        fullWidth
        endAdornment={
          <InputAdornment position="end">
            <IconButton edge="end" onClick={() => copyToClipboard(value)}>
              <CopyOutlined />
            </IconButton>
          </InputAdornment>
        }
        inputProps={{
          readOnly: true,
        }}
      />
    </FormControl>
  );
};

const ConnectionInfoDialog = ({ onClose, account, ...rest }: ConnectionInfoDialogProps) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();

  const bucketSlug = (name: string) => {
    const s = name.toLowerCase();
    // keep a-z, 0-9 and '-'; replace others with '-'
    const slug = s
      .split("")
      .map((ch) => (/[a-z0-9-]/.test(ch) ? ch : "-"))
      .join("")
      .replace(/^-+|[-]+$/g, "");
    return slug || "bucket";
  };

  const name = account?.name ?? "";
  const slug = bucketSlug(name);
  const s3Enabled = !!name && name === slug;

  return (
    <DraggableDialog
      title={t("application:setting.connectionInfo")}
      showActions
      onAccept={() => onClose && onClose({}, "escapeKeyDown")}
      dialogProps={{
        onClose: onClose,
        fullWidth: true,
        maxWidth: "xs",
        disableRestoreFocus: true,
        ...rest,
      }}
    >
      <DialogContent sx={{ pt: 1 }}>
        <Stack spacing={2} direction={"column"}>
          {/* WebDAV instructions */}
          <InfoTextField label={t("application:setting.webdavServer")} value={window.location.origin + "/dav"} />
          <InfoTextField
            label={t("application:setting.userName")}
            value={SessionManager.currentLoginOrNull()?.user.email ?? ""}
          />
          <InfoTextField label={t("application:login.password")} value={account?.password ?? ""} />

          {/* S3 instructions */}
          <InfoTextField label={t("application:setting.s3Server")} value={window.location.origin + "/s3"} />
          {s3Enabled ? (
            <>
              <InfoTextField
                label={t("application:setting.s3AccessKeyId")}
                value={SessionManager.currentLoginOrNull()?.user.email ?? ""}
              />
              <InfoTextField label={t("application:setting.s3SecretKey")} value={account?.password ?? ""} />
              <InfoTextField label={t("application:setting.s3Region")} value={"us-east-1"} />
              <InfoTextField label={t("application:setting.s3BucketName")} value={name} />
            </>
          ) : (
            <>
              <InfoTextField
                label={t("application:setting.s3Unavailable")}
                value={t("application:setting.s3NameNotS3Compatible", { slug })}
              />
            </>
          )}
        </Stack>
      </DialogContent>
    </DraggableDialog>
  );
};
export default ConnectionInfoDialog;
