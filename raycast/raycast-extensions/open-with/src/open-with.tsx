import {
  Action,
  ActionPanel,
  Application,
  Clipboard,
  closeMainWindow,
  Icon,
  List,
  popToRoot,
  showToast,
  Toast,
} from "@raycast/api";
import { useEffect, useState } from "react";
import { homedir } from "node:os";
import { basename, dirname } from "node:path";
import { appId, canOpen, loadAppIds, loadInstalledApps, openTarget, saveAppIds } from "./apps";
import { parseTarget, Target } from "./targets";

// Raycast API 는 현재 항목을 포함해 최근 6개(offset 0~5)까지만 읽을 수 있다
const OFFSETS = [0, 1, 2, 3, 4, 5];

const targetKey = (target: Target) => target.value + ":" + (target.kind === "path" ? (target.position ?? "") : "");

async function loadTargets(): Promise<Target[]> {
  const contents = await Promise.all(OFFSETS.map((offset) => Clipboard.read({ offset }).catch(() => undefined)));
  const targets = new Map<string, Target>();
  for (const content of contents) {
    const target = content && parseTarget(content);
    if (target && !targets.has(targetKey(target))) targets.set(targetKey(target), target);
  }
  return [...targets.values()];
}

export default function Command() {
  const [targets, setTargets] = useState<Target[]>();
  const [installed, setInstalled] = useState<Application[]>();
  const [ids, setIds] = useState<string[]>();

  useEffect(() => {
    loadTargets().then(setTargets);
    loadInstalledApps().then(setInstalled);
    loadAppIds().then(setIds);
  }, []);

  const apps = (ids ?? []).flatMap((id) => installed?.find((app) => appId(app) === id) ?? []);

  async function updateIds(next: string[]) {
    setIds(next);
    await saveAppIds(next);
  }

  async function run(target: Target, app?: Application) {
    try {
      await openTarget(target, app);
      await closeMainWindow();
      await popToRoot();
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: (app?.name ?? "기본 앱") + "(으)로 열지 못함",
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const manageAction = (
    <Action.Push
      title="앱 추가/제거…"
      icon={Icon.AppWindowGrid2x2}
      shortcut={{ modifiers: ["cmd"], key: "n" }}
      target={<ManageApps installed={installed ?? []} initialIds={ids ?? []} onChange={updateIds} />}
    />
  );

  return (
    <List isLoading={!targets || !installed || !ids} searchBarPlaceholder="최근 클립보드에서 열 항목 찾기">
      <List.EmptyView
        title="열 수 있는 항목이 없습니다"
        description="최근 클립보드 6개 안에 파일, 경로, URL이 없습니다. 더 오래된 항목은 Clipboard History에서 ⌘↵로 다시 복사하세요."
        actions={<ActionPanel>{manageAction}</ActionPanel>}
      />
      {targets?.map((target) => (
        <List.Item
          key={targetKey(target)}
          title={target.kind === "url" ? target.value : basename(target.value) || target.value}
          subtitle={target.kind === "path" ? dirname(target.value).replace(homedir(), "~") : undefined}
          keywords={target.value.split(/[/\s]+/)}
          icon={target.kind === "url" ? Icon.Globe : { fileIcon: target.value }}
          accessories={target.kind === "path" && target.position ? [{ tag: "줄 " + target.position }] : []}
          actions={
            <ActionPanel>
              <ActionPanel.Section title="열기">
                <Action title="기본 앱으로 열기 (open)" icon={Icon.ArrowNe} onAction={() => run(target)} />
                {apps
                  .filter((app) => canOpen(app, target))
                  .map((app) => (
                    <Action
                      key={appId(app)}
                      title={app.name + "(으)로 열기"}
                      icon={{ fileIcon: app.path }}
                      onAction={() => run(target, app)}
                    />
                  ))}
              </ActionPanel.Section>
              <ActionPanel.Section>
                {target.kind === "path" && <Action.OpenWith title="이번만 다른 앱으로 열기…" path={target.value} />}
                {target.kind === "path" && <Action.ShowInFinder title="Finder에서 보기" path={target.value} />}
                {manageAction}
              </ActionPanel.Section>
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}

function ManageApps(props: { installed: Application[]; initialIds: string[]; onChange: (ids: string[]) => void }) {
  // push 된 화면은 부모 상태를 따라 다시 그려지지 않으므로 자체 상태를 둔다
  const [ids, setIds] = useState(props.initialIds);

  function toggle(id: string) {
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    setIds(next);
    props.onChange(next);
  }

  const shown = ids.flatMap((id) => props.installed.find((app) => appId(app) === id) ?? []);
  const others = props.installed.filter((app) => !ids.includes(appId(app)));

  const item = (app: Application, added: boolean) => (
    <List.Item
      key={appId(app)}
      title={app.name}
      icon={{ fileIcon: app.path }}
      accessories={added ? [{ icon: Icon.CheckCircle }] : []}
      actions={
        <ActionPanel>
          <Action
            title={added ? "목록에서 제거" : "목록에 추가"}
            icon={added ? Icon.MinusCircle : Icon.PlusCircle}
            onAction={() => toggle(appId(app))}
          />
        </ActionPanel>
      }
    />
  );

  return (
    <List navigationTitle="Open With 앱 관리" searchBarPlaceholder="추가하거나 제거할 앱 찾기">
      <List.Section title="사용 중">{shown.map((app) => item(app, true))}</List.Section>
      <List.Section title="다른 앱">{others.map((app) => item(app, false))}</List.Section>
    </List>
  );
}
