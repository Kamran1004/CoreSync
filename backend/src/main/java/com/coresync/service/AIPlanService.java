package com.coresync.service;

import com.coresync.model.entity.UserProfile;
import com.coresync.repository.UserProfileRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

/**
 * AI 个性化训练计划生成服务
 * 通过原生 HTTP 调用 DeepSeek API（兼容 OpenAI 协议）
 * 如果未配置 API Key，则使用后备默认计划
 */
@Slf4j
@Service
public class AIPlanService {

    private final String apiKey;
    private final String baseUrl;
    private final UserProfileRepository userProfileRepository;
    private final RestTemplate restTemplate;

    public AIPlanService(
            @Value("${spring.ai.openai.api-key:}") String apiKey,
            @Value("${spring.ai.openai.base-url:https://api.deepseek.com/v1}") String baseUrl,
            UserProfileRepository userProfileRepository) {
        this.apiKey = apiKey;
        this.baseUrl = baseUrl;
        this.userProfileRepository = userProfileRepository;
        this.restTemplate = new RestTemplate();

        if (apiKey.isEmpty()) {
            log.info("DeepSeek API Key 未配置，AI 训练计划将使用默认推荐模板");
        } else {
            log.info("DeepSeek AI 已配置 (base-url={})", baseUrl);
        }
    }

    /**
     * 根据用户身体资料 + 目标生成个性化训练计划
     */
    public String generatePlan(Long userId) {
        UserProfile profile = userProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("请先完善个人资料"));

        // 如果没有 API Key，返回默认计划
        if (apiKey == null || apiKey.isEmpty()) {
            return generateDefaultPlan(profile);
        }

        String prompt = buildPrompt(profile);

        try {
            Map<String, Object> requestBody = Map.of(
                    "model", "deepseek-chat",
                    "messages", List.of(
                            Map.of("role", "system", "content", "你是一位专业的健身教练和训练规划师。请用中文回答，使用Markdown格式。"),
                            Map.of("role", "user", "content", prompt)
                    ),
                    "temperature", 0.7,
                    "max_tokens", 4096
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

            ResponseEntity<Map> response = restTemplate.postForEntity(
                    baseUrl + "/chat/completions", request, Map.class);

            Map<String, Object> body = response.getBody();
            if (body != null) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) body.get("choices");
                if (choices != null && !choices.isEmpty()) {
                    Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
                    String content = (String) message.get("content");
                    log.info("AI workout plan generated for user {}", userId);
                    return content;
                }
            }

            throw new RuntimeException("AI 返回为空");
        } catch (Exception e) {
            log.error("AI plan generation failed: {}", e.getMessage());
            return generateDefaultPlan(profile);
        }
    }

    /**
     * 构建给 AI 的 Prompt
     */
    private String buildPrompt(UserProfile profile) {
        String goalText = switch (profile.getGoal()) {
            case LOSE_FAT -> "减脂（减少体脂，保持肌肉）";
            case BUILD_MUSCLE -> "增肌（增加肌肉量，提升力量）";
            case MAINTAIN -> "维持当前体重和体型";
        };

        String activityText = switch (profile.getActivityLevel()) {
            case SEDENTARY, LIGHTLY_ACTIVE -> "初学者";
            case MODERATELY_ACTIVE -> "中级训练者";
            case VERY_ACTIVE, EXTREMELY_ACTIVE -> "高级训练者";
        };

        return String.format("""
                请根据以下用户信息，生成一份个性化的周训练计划。

                【用户信息】
                - 性别: %s
                - 年龄: %d 岁
                - 身高: %.1f cm
                - 体重: %.1f kg
                - 训练水平: %s
                - 目标: %s

                【输出要求】
                1. 请用中文输出，使用 Markdown 格式
                2. 按周一到周日列出每天的训练内容
                3. 每天包含：训练部位、具体动作、建议组数和次数范围、休息时间
                4. 考虑用户训练水平，初学者给简单动作，高级者给更复杂的训练
                5. 每周包含 3-6 天训练（根据目标和水平调整）
                6. 必须包含休息日
                7. 训练计划末尾添加3条简短的安全提醒
                """,
                profile.getGender() == UserProfile.Gender.MALE ? "男" : "女",
                profile.getAge(),
                profile.getHeightCm().doubleValue(),
                profile.getWeightKg().doubleValue(),
                activityText,
                goalText
        );
    }

    /**
     * 默认训练计划（当 AI API 不可用时）
     */
    private String generateDefaultPlan(UserProfile profile) {
        String level = switch (profile.getActivityLevel()) {
            case SEDENTARY, LIGHTLY_ACTIVE -> "新手";
            case MODERATELY_ACTIVE -> "中级";
            default -> "高级";
        };

        return String.format("""
                # 🏋️ 你的个性化训练计划 (%s - %s)

                > ℹ️ 当前使用默认推荐计划。配置 DeepSeek API Key 后可获得 AI 定制计划。

                ## 📅 每周安排

                | 日期 | 训练内容 | 预计时长 |
                |------|---------|---------|
                | 周一 | 胸部 + 三头肌 | 45-60分钟 |
                | 周二 | 背部 + 二头肌 | 45-60分钟 |
                | 周三 | 休息 | - |
                | 周四 | 腿部 + 肩部 | 50-65分钟 |
                | 周五 | 核心 + 有氧 | 40-50分钟 |
                | 周六 | 全身轻量训练 | 40-50分钟 |
                | 周日 | 休息 | - |

                ## 🏋️ 每日训练详情

                ### 周一 - 胸部 + 三头肌
                - 杠铃卧推: 4组 × 8-12次
                - 上斜哑铃卧推: 3组 × 10-12次
                - 龙门架夹胸: 3组 × 12-15次
                - 绳索下压: 3组 × 12-15次
                - 窄距卧推: 3组 × 10-12次

                ### 周二 - 背部 + 二头肌
                - 引体向上: 4组 × 力竭
                - 杠铃划船: 4组 × 8-12次
                - 高位下拉: 3组 × 10-12次
                - 杠铃弯举: 3组 × 10-12次
                - 锤式弯举: 3组 × 12-15次

                ### 周四 - 腿部 + 肩部
                - 杠铃深蹲: 4组 × 8-12次
                - 罗马尼亚硬拉: 3组 × 10-12次
                - 腿举: 3组 × 12-15次
                - 哑铃推举: 4组 × 8-12次
                - 侧平举: 3组 × 15-20次

                ### 周五 - 核心 + 有氧
                - 平板支撑: 3组 × 45-60秒
                - 卷腹: 3组 × 20次
                - 俄罗斯转体: 3组 × 20次
                - 跑步/椭圆机: 25分钟

                ### 周六 - 全身轻量训练
                可选择瑜伽、游泳、快走等低强度活动

                ## ⚠️ 安全提醒
                1. **热身**：每次训练前做5-10分钟动态拉伸和轻重量热身组
                2. **动作规范**：初学者应优先保证动作正确，重量其次
                3. **倾听身体**：如感疼痛立即停止，不要带伤训练
                """, level, profile.getGoal());
    }
}
