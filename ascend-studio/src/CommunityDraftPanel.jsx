import { ICON_SIZE } from "./icon-system.js";
import { useState } from "react";
import { IconArrowLeft, IconFileDescription, IconMaximize, IconSparkles, IconX } from "@tabler/icons-react";
import "./community-draft.css";
import { ChannelDraftContent } from "./ChannelDraftContent.jsx";
import "./channel-draft.css";
import { PublishedChannelPreview } from "./PublishedChannelPreview.jsx";
import { CommunityReview } from "./CommunityReview.jsx";
import ascendCommunityMark from "./assets/channel-marks/ascend-community.svg";
import gitcodeMark from "./assets/channel-marks/gitcode.svg";
import csdnMark from "./assets/channel-marks/csdn.svg";
import douyinMark from "./assets/channel-marks/douyin.svg";

const CHANNELS = [
  {
    id: "community",
    name: "昇腾社区",
    reward: "审核通过后 +20 积分（以社区规则为准）",
    rewardShort: "审核后 +20 积分",
    button: "审阅并提交",
  },
  {
    id: "gitcode",
    name: "GitCode",
    reward: "投稿被采纳后 +50 积分（以活动规则为准）",
    rewardShort: "采纳后 +50 积分",
    button: "审阅并发布",
  },
  { id: "csdn", name: "CSDN", reward: "原创内容 +10 积分（以平台规则为准）", rewardShort: "+10 积分", button: "审阅并发布" },
  {
    id: "tiktok",
    name: "抖音",
    reward: "按播放表现可能获得创作收益",
    rewardShort: "根据播放表现进行激励",
    button: "预览并发布",
  },
];
const CHANNEL_BY_ID = Object.fromEntries(CHANNELS.map((channel) => [channel.id, channel]));
const CHANNEL_MARKS = {
  community: ascendCommunityMark,
  gitcode: gitcodeMark,
  csdn: csdnMark,
  tiktok: douyinMark,
};

export function CommunityDraftPanel({ draft, onUpdate, onClose, onSubmit }) {
  const [focused, setFocused] = useState("community");
  const [view, setView] = useState(() => (draft.status === "submitted" ? "published" : "community"));
  const [expanded, setExpanded] = useState(false);
  const [selectedChannels, setSelectedChannels] = useState(() => (draft.status === "submitted" ? [] : ["community"]));
  const [channelStates, setChannelStates] = useState(() => ({
    community: { generated: true, published: draft.status === "submitted" },
    gitcode: { generated: true, published: false },
    csdn: { generated: true, published: false },
    tiktok: { generated: true, published: false },
  }));
  const [publishedChannelIds, setPublishedChannelIds] = useState(() => (draft.status === "submitted" ? ["community"] : []));
  const [publishedActiveChannel, setPublishedActiveChannel] = useState("community");
  const overview = view === "overview";
  const publishedPreview = view === "published";
  const activeChannel = publishedPreview ? publishedActiveChannel : overview ? "community" : view;
  const channelDetails = CHANNEL_BY_ID[activeChannel] || CHANNEL_BY_ID.community;
  const channelState = channelStates[activeChannel] || { generated: true, published: false };
  const submitted = draft.status === "submitted";
  const overviewChannelStates = submitted
    ? { ...channelStates, community: { ...channelStates.community, generated: true, published: true } }
    : channelStates;
  const setChannelState = (channelId, change) =>
    setChannelStates((states) => ({ ...states, [channelId]: { ...(states[channelId] || {}), ...change } }));
  const toggleSelectedChannel = (channelId) => {
    if (channelStates[channelId]?.published || (channelId === "community" && submitted)) return;
    setSelectedChannels((selected) =>
      selected.includes(channelId) ? selected.filter((id) => id !== channelId) : [...selected, channelId],
    );
  };
  const showPublishedPreviews = (channelIds) => {
    const ids = [...new Set(channelIds)].filter((id) => CHANNEL_BY_ID[id]);
    if (!ids.length) return;
    setPublishedChannelIds(ids);
    setPublishedActiveChannel(ids[0]);
    setView("published");
  };
  const openSelectedPublishedPreviews = () => {
    const latestPublished = publishedChannelIds.filter(
      (id) => channelStates[id]?.published || (id === "community" && submitted),
    );
    const selectedPublished = selectedChannels.filter(
      (id) => channelStates[id]?.published || (id === "community" && submitted),
    );
    showPublishedPreviews(latestPublished.length ? latestPublished : selectedPublished);
  };
  const showChannelOverview = () => {
    setFocused(activeChannel);
    setView("overview");
  };
  const publishChannel = (channelId) => {
    setChannelState(channelId, { generated: true, published: true });
    setSelectedChannels((selected) => selected.filter((id) => id !== channelId));
    if (channelId === "community") onSubmit();
    showPublishedPreviews([channelId]);
  };
  const publishSelectedChannels = () => {
    const pendingChannels = selectedChannels.filter((id) => !channelStates[id]?.published);
    if (!pendingChannels.length) return;
    setChannelStates((states) =>
      pendingChannels.reduce(
        (next, id) => ({
          ...next,
          [id]: { ...(states[id] || {}), generated: true, published: true },
        }),
        { ...states },
      ),
    );
    setSelectedChannels((selected) => selected.filter((id) => !pendingChannels.includes(id)));
    if (pendingChannels.includes("community")) {
      onSubmit();
    }
    const batchChannels = pendingChannels;
    setPublishedChannelIds(batchChannels);
    setPublishedActiveChannel(pendingChannels[0] || batchChannels[0]);
    setView("published");
  };
  const openChannel = (channelId) => {
    if (channelStates[channelId]?.published || (channelId === "community" && submitted)) {
      const publishedGroup = publishedChannelIds.filter(
        (id) => channelStates[id]?.published || (id === "community" && submitted),
      );
      const channelsToShow = publishedGroup.includes(channelId) ? publishedGroup : [channelId];
      setPublishedChannelIds(channelsToShow);
      setPublishedActiveChannel(channelId);
      setView("published");
    } else {
      setView(channelId);
    }
  };
  if (publishedPreview)
    return (
      <section
        className={`community-draft-panel${expanded ? " is-expanded" : ""}`}
        aria-label="发布后内容预览"
        role={expanded ? "dialog" : undefined}
        aria-modal={expanded ? "true" : undefined}
      >
        <PublishedChannelPreview
          draft={draft}
          channelIds={publishedChannelIds.filter((id) => channelStates[id]?.published || (id === "community" && submitted))}
          activeChannel={activeChannel}
          onSelect={setPublishedActiveChannel}
          onBack={showChannelOverview}
          expanded={expanded}
          onToggleExpanded={() => setExpanded((value) => !value)}
          onClose={onClose}
        />
      </section>
    );

  if (overview || view === "community") {
    return (
      <CommunityReview
        key={view}
        draft={draft}
        onUpdate={onUpdate}
        onClose={onClose}
        expanded={expanded}
        setExpanded={setExpanded}
        overview={overview}
        channels={CHANNELS}
        marks={CHANNEL_MARKS}
        channelStates={overviewChannelStates}
        selectedChannels={selectedChannels}
        toggleSelectedChannel={toggleSelectedChannel}
        focused={focused}
        focus={setFocused}
        openChannel={openChannel}
        showChannelOverview={showChannelOverview}
        onBack={() => setView("community")}
        publishChannel={publishChannel}
        publishSelectedChannels={publishSelectedChannels}
        openSelectedPublishedPreviews={openSelectedPublishedPreviews}
      />
    );
  }
  return (
    <section
      className={`community-draft-panel${expanded ? " is-expanded" : ""}`}
      aria-label={`${channelDetails.name}发布草稿`}
      role={expanded ? "dialog" : undefined}
      aria-modal={expanded || undefined}
    >
      <header className="community-draft-header">
        <div className="community-draft-title">
          <IconFileDescription size={ICON_SIZE.feature} aria-hidden="true" />
          <h2>{channelDetails.name}</h2>
          <span
            className={`community-draft-status${channelState.published ? " is-submitted" : channelState.generated ? " is-review" : ""}`}
          >
            {channelState.published ? "已发布 · 演示" : channelState.generated ? "待你审阅" : "待生成"}
          </span>
        </div>
        <div
          className="community-incentive-alert"
          role="status"
          aria-label={channelDetails.reward}
          title={channelDetails.reward}
        >
          <IconSparkles size={ICON_SIZE.inline} aria-hidden="true" />
          <span>{channelDetails.rewardShort}</span>
        </div>
        <button type="button" className="community-channel-back" onClick={showChannelOverview}>
          <IconArrowLeft size={ICON_SIZE.inline} />
          返回渠道总览
        </button>
        <div className="community-draft-header-actions">
          <button
            type="button"
            className={`community-draft-zoom${expanded ? " is-active" : ""}`}
            onClick={() => setExpanded((value) => !value)}
            aria-label={expanded ? "缩小草稿预览" : "放大草稿预览"}
            title={expanded ? "缩小预览" : "放大预览"}
          >
            <IconMaximize size={ICON_SIZE.control} />
          </button>
          <button type="button" className="community-draft-close" onClick={onClose} aria-label="关闭社区经验草稿">
            <IconX size={ICON_SIZE.heading} />
          </button>
        </div>
      </header>
      <ChannelDraftContent
        channel={activeChannel}
        draft={draft}
        generated={channelState.generated}
        published={channelState.published}
        onGenerate={() => setChannelState(activeChannel, { generated: true })}
        onPublish={() => publishChannel(activeChannel)}
        publishLabel={channelDetails.button}
      />
    </section>
  );
}

export default CommunityDraftPanel;
