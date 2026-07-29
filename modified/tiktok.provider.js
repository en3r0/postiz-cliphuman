"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TiktokProvider = void 0;
const tslib_1 = require("tslib");
const dayjs_1 = tslib_1.__importDefault(require("dayjs"));
const social_abstract_1 = require("../social.abstract");
const tiktok_dto_1 = require("../../dtos/posts/providers-settings/tiktok.dto");
const timer_1 = require("../../../../helpers/src/utils/timer");
const has_extension_1 = require("../../../../helpers/src/utils/has.extension");
const rules_description_decorator_1 = require("../../chat/rules.description.decorator");
let TiktokProvider = class TiktokProvider extends social_abstract_1.SocialAbstract {
    constructor() {
        super(...arguments);
        this.identifier = 'tiktok';
        this.name = 'Tiktok';
        this.isBetweenSteps = false;
        this.convertToJPEG = true;
        this.scopes = [
            'video.list',
            'user.info.basic',
            'video.publish',
            'video.upload',
        ];
        this.maxConcurrentJob = 300;
        this.dto = tiktok_dto_1.TikTokDto;
        this.editor = 'normal';
    }
    maxLength() {
        return 2000;
    }
    handleErrors(body) {
        if (body.indexOf('access_token_invalid') > -1) {
            return {
                type: 'refresh-token',
                value: 'Access token invalid, please re-authenticate your TikTok account',
            };
        }
        if (body.indexOf('scope_not_authorized') > -1) {
            return {
                type: 'bad-body',
                value: 'Missing required permissions, please re-authenticate with all scopes',
            };
        }
        if (body.indexOf('scope_permission_missed') > -1) {
            return {
                type: 'bad-body',
                value: 'Additional permissions required, please re-authenticate',
            };
        }
        if (body.indexOf('rate_limit_exceeded') > -1) {
            return {
                type: 'bad-body',
                value: 'TikTok API rate limit exceeded, please try again later',
            };
        }
        if (body.indexOf('file_format_check_failed') > -1) {
            return {
                type: 'bad-body',
                value: 'File format is invalid, please check video specifications',
            };
        }
        if (body.indexOf('app_version_check_failed') > -1) {
            return {
                type: 'bad-body',
                value: 'In order to use the TikTok upload feature, you have to update your app to the latest version',
            };
        }
        if (body.indexOf('duration_check_failed') > -1) {
            return {
                type: 'bad-body',
                value: 'Video duration is invalid, please check video specifications',
            };
        }
        if (body.indexOf('frame_rate_check_failed') > -1) {
            return {
                type: 'bad-body',
                value: 'Video frame rate is invalid, please check video specifications',
            };
        }
        if (body.indexOf('video_pull_failed') > -1) {
            return {
                type: 'bad-body',
                value: 'Failed to pull video from URL, please check the URL',
            };
        }
        if (body.indexOf('photo_pull_failed') > -1) {
            return {
                type: 'bad-body',
                value: 'Failed to pull photo from URL, please check the URL',
            };
        }
        if (body.indexOf('spam_risk_user_banned_from_posting') > -1) {
            return {
                type: 'bad-body',
                value: 'Account banned from posting, please check TikTok account status',
            };
        }
        if (body.indexOf('spam_risk_text') > -1) {
            return {
                type: 'bad-body',
                value: 'TikTok detected potential spam in the post text',
            };
        }
        if (body.indexOf('spam_risk_too_many_posts') > -1) {
            return {
                type: 'bad-body',
                value: 'TikTok says your daily post limit reached, please try again tomorrow',
            };
        }
        if (body.indexOf('spam_risk_too_many_pending_share') > -1) {
            return {
                type: 'bad-body',
                value: 'TikTok limits pending posts to 5 within any 24-hour period. Please check your TikTok inbox in the TikTok mobile app and try again after 24 hours.',
            };
        }
        if (body.indexOf('spam_risk_user_banned_from_posting') > -1) {
            return {
                type: 'bad-body',
                value: 'Account banned from posting, please check TikTok account status',
            };
        }
        if (body.indexOf('spam_risk') > -1) {
            return {
                type: 'bad-body',
                value: 'TikTok detected potential spam',
            };
        }
        if (body.indexOf('reached_active_user_cap') > -1) {
            return {
                type: 'bad-body',
                value: 'Daily active user quota reached, please try again later',
            };
        }
        if (body.indexOf('unaudited_client_can_only_post_to_private_accounts') > -1) {
            return {
                type: 'bad-body',
                value: 'App not approved for public posting, contact support',
            };
        }
        if (body.indexOf('url_ownership_unverified') > -1) {
            return {
                type: 'bad-body',
                value: 'You have to upload the picture/video to Postiz when sending a URL',
            };
        }
        if (body.indexOf('privacy_level_option_mismatch') > -1) {
            return {
                type: 'bad-body',
                value: 'Privacy level mismatch, please check privacy settings',
            };
        }
        if (body.indexOf('invalid_file_upload') > -1) {
            return {
                type: 'bad-body',
                value: 'Invalid file format or specifications not met',
            };
        }
        if (body.indexOf('invalid_params') > -1) {
            return {
                type: 'bad-body',
                value: 'Invalid request parameters, please check content format',
            };
        }
        if (body.indexOf('internal') > -1) {
            return {
                type: 'bad-body',
                value: 'There is a problem with TikTok servers, please try again later',
            };
        }
        if (body.indexOf('picture_size_check_failed') > -1) {
            return {
                type: 'bad-body',
                value: 'Video must be at least 720p, Picture must no exceed 1080p',
            };
        }
        if (body.indexOf('TikTok API error') > -1) {
            return {
                type: 'bad-body',
                value: 'TikTok API error, please try again',
            };
        }
        return undefined;
    }
    async refreshToken(refreshToken) {
        const value = {
            client_key: process.env.TIKTOK_CLIENT_ID,
            client_secret: process.env.TIKTOK_CLIENT_SECRET,
            grant_type: 'refresh_token',
            refresh_token: refreshToken,
        };
        const { access_token, refresh_token, ...all } = await (await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            method: 'POST',
            body: new URLSearchParams(value).toString(),
        })).json();
        const { data: { user: { avatar_url, display_name, open_id, username }, }, } = await (await fetch('https://open.tiktokapis.com/v2/user/info/?fields=open_id,avatar_url,display_name,union_id', {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${access_token}`,
            },
        })).json();
        return {
            refreshToken: refresh_token,
            expiresIn: (0, dayjs_1.default)().add(23, 'hours').unix() - (0, dayjs_1.default)().unix(),
            accessToken: access_token,
            id: open_id.replace(/-/g, ''),
            name: display_name,
            picture: avatar_url || '',
            username: display_name,
        };
    }
    async generateAuthUrl() {
        const state = Math.random().toString(36).substring(2);
        return {
            url: 'https://www.tiktok.com/v2/auth/authorize/' +
                `?client_key=${process.env.TIKTOK_CLIENT_ID}` +
                `&redirect_uri=${encodeURIComponent(`${process?.env?.FRONTEND_URL?.indexOf('https') === -1
                    ? 'https://redirectmeto.com/'
                    : ''}${process?.env?.FRONTEND_URL}/integrations/social/tiktok`)}` +
                `&state=${state}` +
                `&response_type=code` +
                `&scope=${encodeURIComponent(this.scopes.join(','))}`,
            codeVerifier: state,
            state,
        };
    }
    async authenticate(params) {
        const value = {
            client_key: process.env.TIKTOK_CLIENT_ID,
            client_secret: process.env.TIKTOK_CLIENT_SECRET,
            code: params.code,
            grant_type: 'authorization_code',
            code_verifier: params.codeVerifier,
            redirect_uri: `${process?.env?.FRONTEND_URL?.indexOf('https') === -1
                ? 'https://redirectmeto.com/'
                : ''}${process?.env?.FRONTEND_URL}/integrations/social/tiktok`,
        };
        const { access_token, refresh_token, scope } = await (await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            method: 'POST',
            body: new URLSearchParams(value).toString(),
        })).json();
        this.checkScopes(this.scopes, scope);
        const { data: { user: { avatar_url, display_name, open_id, username }, }, } = await (await fetch('https://open.tiktokapis.com/v2/user/info/?fields=open_id,avatar_url,display_name,union_id', {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${access_token}`,
            },
        })).json();
        return {
            id: open_id.replace(/-/g, ''),
            name: display_name,
            accessToken: access_token,
            refreshToken: refresh_token,
            expiresIn: (0, dayjs_1.default)().add(23, 'hours').unix() - (0, dayjs_1.default)().unix(),
            picture: avatar_url,
            username: display_name,
        };
    }
    async maxVideoLength(accessToken) {
        const { data: { max_video_post_duration_sec }, } = await (await fetch('https://open.tiktokapis.com/v2/post/publish/creator_info/query/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=UTF-8',
                Authorization: `Bearer ${accessToken}`,
            },
        })).json();
        return {
            maxDurationSeconds: max_video_post_duration_sec,
        };
    }
    async uploadedVideoSuccess(id, publishId, accessToken) {
        while (true) {
            const post = await (await this.fetch('https://open.tiktokapis.com/v2/post/publish/status/fetch/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json; charset=UTF-8',
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({
                    publish_id: publishId,
                }),
            }, '', 0, true)).json();
            const { status, publicaly_available_post_id } = post.data;
            if (status === 'SEND_TO_USER_INBOX') {
                return {
                    url: 'https://www.tiktok.com/messages?lang=en',
                    id: 'missing',
                };
            }
            if (status === 'PUBLISH_COMPLETE') {
                return {
                    url: !publicaly_available_post_id
                        ? `https://www.tiktok.com/@${id}`
                        : `https://www.tiktok.com/@${id}/video/` +
                            publicaly_available_post_id,
                    id: !publicaly_available_post_id
                        ? publishId
                        : publicaly_available_post_id?.[0],
                };
            }
            if (status === 'FAILED') {
                const handleError = this.handleErrors(JSON.stringify(post));
                throw new social_abstract_1.BadBody('titok-error-upload', JSON.stringify(post), Buffer.from(JSON.stringify(post)), handleError?.value || '');
            }
            await (0, timer_1.timer)(10000);
        }
    }
    postingMethod(method, isPhoto) {
        switch (method) {
            case 'UPLOAD':
                return isPhoto ? '/content/init/' : '/inbox/video/init/';
            case 'DIRECT_POST':
            default:
                return isPhoto ? '/content/init/' : '/video/init/';
        }
    }
    buildTikokPostInfoBody(firstPost) {
        const isPhoto = !(0, has_extension_1.hasExtension)(firstPost?.media?.[0]?.path, 'mp4');
        const method = firstPost?.settings?.content_posting_method;
        if (method === 'DIRECT_POST') {
            return {
                post_info: {
                    ...(isPhoto && firstPost.settings.title
                        ? { title: firstPost.settings.title.slice(0, 90) }
                        : {}),
                    ...(!isPhoto && firstPost.message
                        ? { title: firstPost.message }
                        : {}),
                    ...(isPhoto ? { description: firstPost.message } : {}),
                    privacy_level: firstPost.settings.privacy_level || 'PUBLIC_TO_EVERYONE',
                    ...(isPhoto
                        ? {}
                        : { disable_duet: !firstPost.settings.duet || false }),
                    disable_comment: !firstPost.settings.comment || false,
                    ...(isPhoto
                        ? {}
                        : { disable_stitch: !firstPost.settings.stitch || false }),
                    ...(isPhoto
                        ? {}
                        : { is_aigc: firstPost.settings.video_made_with_ai || false }),
                    brand_content_toggle: firstPost.settings.brand_content_toggle || false,
                    brand_organic_toggle: firstPost.settings.brand_organic_toggle || false,
                    ...(isPhoto
                        ? {
                            auto_add_music: firstPost.settings.autoAddMusic === 'yes',
                        }
                        : {}),
                },
            };
        }
        return {
            post_info: {
                ...(isPhoto && firstPost.settings.title
                    ? { title: firstPost.settings.title }
                    : {}),
                ...(!isPhoto && firstPost.message ? { title: firstPost.message } : {}),
                ...(isPhoto ? { description: firstPost.message } : {}),
            },
        };
    }
    buildTikokSourceInfoBody(firstPost) {
        const isPhoto = !(0, has_extension_1.hasExtension)(firstPost?.media?.[0]?.path, 'mp4');
        if (isPhoto) {
            return {
                post_mode: firstPost?.settings?.content_posting_method === 'DIRECT_POST'
                    ? 'DIRECT_POST'
                    : 'MEDIA_UPLOAD',
                media_type: 'PHOTO',
                source_info: {
                    source: 'PULL_FROM_URL',
                    photo_cover_index: 0,
                    photo_images: firstPost.media?.map((p) => p.path),
                },
            };
        }
        return {
            source_info: {
                source: 'PULL_FROM_URL',
                video_url: firstPost?.media?.[0]?.path,
                ...(firstPost?.media?.[0]?.thumbnailTimestamp
                    ? {
                        video_cover_timestamp_ms: firstPost?.media?.[0]?.thumbnailTimestamp,
                    }
                    : {}),
            },
        };
    }
    async post(id, accessToken, postDetails, integration) {
        const [firstPost] = postDetails;
        const isPhoto = !(0, has_extension_1.hasExtension)(firstPost?.media?.[0]?.path, 'mp4');
        console.log({
            ...this.buildTikokPostInfoBody(firstPost),
            ...this.buildTikokSourceInfoBody(firstPost),
        });
        const { data: { publish_id }, } = await (await this.fetch(`https://open.tiktokapis.com/v2/post/publish${this.postingMethod(firstPost.settings.content_posting_method, !(0, has_extension_1.hasExtension)(firstPost?.media?.[0]?.path, 'mp4'))}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=UTF-8',
                Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
                ...this.buildTikokPostInfoBody(firstPost),
                ...this.buildTikokSourceInfoBody(firstPost),
            }),
        })).json();
        const { url, id: videoId } = await this.uploadedVideoSuccess(integration.profile, publish_id, accessToken);
        return [
            {
                id: firstPost.id,
                releaseURL: url,
                postId: String(videoId),
                status: 'success',
            },
        ];
    }
    async analytics(id, accessToken, date) {
        const today = (0, dayjs_1.default)().format('YYYY-MM-DD');
        try {
            const userStatsResponse = await this.fetch('https://open.tiktokapis.com/v2/user/info/?fields=follower_count,following_count,likes_count,video_count', {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            const userStatsData = await userStatsResponse.json();
            const userStats = userStatsData?.data?.user;
            const result = [];
            if (userStats) {
                if (userStats.follower_count !== undefined) {
                    result.push({
                        label: 'Followers',
                        percentageChange: 0,
                        data: [{ total: String(userStats.follower_count), date: today }],
                    });
                }
                if (userStats.following_count !== undefined) {
                    result.push({
                        label: 'Following',
                        percentageChange: 0,
                        data: [{ total: String(userStats.following_count), date: today }],
                    });
                }
                if (userStats.likes_count !== undefined) {
                    result.push({
                        label: 'Total Likes',
                        percentageChange: 0,
                        data: [{ total: String(userStats.likes_count), date: today }],
                    });
                }
                if (userStats.video_count !== undefined) {
                    result.push({
                        label: 'Videos',
                        percentageChange: 0,
                        data: [{ total: String(userStats.video_count), date: today }],
                    });
                }
            }
            const videoListResponse = await this.fetch('https://open.tiktokapis.com/v2/video/list/?fields=id', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({ max_count: 20 }),
            });
            const videoListData = await videoListResponse.json();
            const videos = videoListData?.data?.videos;
            if (videos && videos.length > 0) {
                const videoIds = videos.map((v) => v.id);
                const videoQueryResponse = await this.fetch('https://open.tiktokapis.com/v2/video/query/?fields=id,like_count,comment_count,share_count,view_count', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${accessToken}`,
                    },
                    body: JSON.stringify({
                        filters: { video_ids: videoIds },
                    }),
                });
                const videoQueryData = await videoQueryResponse.json();
                const videoDetails = videoQueryData?.data?.videos;
                if (videoDetails && videoDetails.length > 0) {
                    let totalViews = 0;
                    let totalLikes = 0;
                    let totalComments = 0;
                    let totalShares = 0;
                    for (const video of videoDetails) {
                        totalViews += video.view_count || 0;
                        totalLikes += video.like_count || 0;
                        totalComments += video.comment_count || 0;
                        totalShares += video.share_count || 0;
                    }
                    result.push({
                        label: 'Views',
                        percentageChange: 0,
                        data: [{ total: String(totalViews), date: today }],
                    });
                    result.push({
                        label: 'Recent Likes',
                        percentageChange: 0,
                        data: [{ total: String(totalLikes), date: today }],
                    });
                    result.push({
                        label: 'Recent Comments',
                        percentageChange: 0,
                        data: [{ total: String(totalComments), date: today }],
                    });
                    result.push({
                        label: 'Recent Shares',
                        percentageChange: 0,
                        data: [{ total: String(totalShares), date: today }],
                    });
                }
            }
            return result;
        }
        catch (err) {
            console.error('Error fetching TikTok analytics:', err);
            return [];
        }
    }
    async missing(id, accessToken) {
        try {
            const videoListResponse = await this.fetch('https://open.tiktokapis.com/v2/video/list/?fields=id,cover_image_url,title', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({ max_count: 20 }),
            });
            const videoListData = await videoListResponse.json();
            const videos = videoListData?.data?.videos;
            if (!videos || videos.length === 0) {
                return [];
            }
            return videos.map((v) => ({
                id: String(v.id),
                url: v.cover_image_url,
            }));
        }
        catch (err) {
            console.error('Error fetching TikTok missing content:', err);
            return [];
        }
    }
    async postAnalytics(integrationId, accessToken, postId, fromDate) {
        const today = (0, dayjs_1.default)().format('YYYY-MM-DD');
        if (postId.indexOf('v_pub_url') > -1) {
            const post = await (await this.fetch('https://open.tiktokapis.com/v2/post/publish/status/fetch/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json; charset=UTF-8',
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({
                    publish_id: postId,
                }),
            }, '', 0, true)).json();
            if (!post?.data?.publicaly_available_post_id?.[0]) {
                return [];
            }
            postId = post.data.publicaly_available_post_id[0];
        }
        try {
            const response = await this.fetch('https://open.tiktokapis.com/v2/video/query/?fields=id,like_count,comment_count,share_count,view_count', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({
                    filters: {
                        video_ids: [postId],
                    },
                }),
            });
            const data = await response.json();
            const video = data?.data?.videos?.[0];
            if (!video) {
                return [];
            }
            const result = [];
            if (video.view_count !== undefined) {
                result.push({
                    label: 'Views',
                    percentageChange: 0,
                    data: [{ total: String(video.view_count), date: today }],
                });
            }
            if (video.like_count !== undefined) {
                result.push({
                    label: 'Likes',
                    percentageChange: 0,
                    data: [{ total: String(video.like_count), date: today }],
                });
            }
            if (video.comment_count !== undefined) {
                result.push({
                    label: 'Comments',
                    percentageChange: 0,
                    data: [{ total: String(video.comment_count), date: today }],
                });
            }
            if (video.share_count !== undefined) {
                result.push({
                    label: 'Shares',
                    percentageChange: 0,
                    data: [{ total: String(video.share_count), date: today }],
                });
            }
            return result;
        }
        catch (err) {
            console.error('Error fetching TikTok post analytics:', err);
            return [];
        }
    }
};
exports.TiktokProvider = TiktokProvider;
exports.TiktokProvider = TiktokProvider = tslib_1.__decorate([
    (0, rules_description_decorator_1.Rules)('TikTok can have one video or one picture or multiple pictures, it cannot be without an attachment')
], TiktokProvider);
//# sourceMappingURL=tiktok.provider.js.map
