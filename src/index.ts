import type { PluginModule, OB11PostSendMsg } from "napcat-types";

// ============ 配置 ============
interface EchoConfig {
  enabledGroupIds: string;
  threshold: number;
}

const DEFAULT_CONFIG: EchoConfig = {
  enabledGroupIds: "",
  threshold: 3, // 连续 N 人发同一句话后复读
};

let config: EchoConfig = { ...DEFAULT_CONFIG };

// 群消息追踪：key = groupId, value = { text, users[], echoed }
interface GroupTrack {
  text: string;
  users: Set<string>;
  echoed: boolean;
}
const groupTracks = new Map<string, GroupTrack>();

// ============ 生命周期 ============
export const plugin_init: PluginModule["plugin_init"] = async (ctx) => {
  ctx.logger.log("[复读] 插件已初始化");
};

export const plugin_onmessage: PluginModule["plugin_onmessage"] = async (
  ctx,
  event
) => {
  if (event.post_type !== "message") return;
  if (event.message_type !== "group") return;

  const groupId = String((event as any).group_id);
  const userId = String(event.user_id);
  const rawMsg = event.raw_message || "";

  // 忽略空消息和图片消息
  if (!rawMsg || rawMsg.startsWith("[CQ:")) return;

  const enabledGroups = config.enabledGroupIds.split(",").map((s) => s.trim());
  if (!enabledGroups.includes(groupId)) return;

  const track = groupTracks.get(groupId);

  if (track && track.text === rawMsg) {
    // 同一句话，不同用户
    if (!track.users.has(userId)) {
      track.users.add(userId);
    }

    // 达到阈值且本轮未复读过
    if (track.users.size >= config.threshold && !track.echoed) {
      track.echoed = true;
      ctx.logger.log(
        `[复读] 群 ${groupId} 复读: "${rawMsg}" (${track.users.size}人)`
      );

      const params: OB11PostSendMsg = {
        message: rawMsg,
        message_type: "group",
        group_id: groupId,
      };
      try {
        await ctx.actions.call(
          "send_msg",
          params,
          ctx.adapterName,
          ctx.pluginManager.config
        );
      } catch (e: any) {
        ctx.logger.log(`[复读] 发送失败: ${e.message}`);
      }
    }
  } else {
    // 新的内容，重置追踪
    groupTracks.set(groupId, {
      text: rawMsg,
      users: new Set([userId]),
      echoed: false,
    });
  }
};

export const plugin_cleanup: PluginModule["plugin_cleanup"] = (ctx) => {
  groupTracks.clear();
  ctx.logger.log("[复读] 插件已卸载");
};

// ============ 配置面板 ============
export const plugin_config_ui = [
  {
    key: "enabledGroupIds",
    label: "启用的群号",
    type: "string",
    default: "",
    description: "多个群号用逗号分隔，如: 123456,789012",
  },
  {
    key: "threshold",
    label: "复读阈值",
    type: "number",
    default: 3,
    description: "连续多少个不同的人发同一句话后复读（每轮仅复读一次）",
  },
];

export const plugin_get_config = () => config;

export const plugin_set_config = (_ctx: any, newConfig: any) => {
  config = { ...DEFAULT_CONFIG, ...newConfig };
};

export const plugin_on_config_change = (
  _ctx: any,
  _ui: any,
  key: string,
  value: any
) => {
  if (key in config) {
    (config as any)[key] = value;
  }
};
