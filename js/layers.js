addLayer("p", {
    name: "protons",
    symbol: "P",
    position: 2,
    startData() { return {
        unlocked: true,
        points: new Decimal(0),
        completedAchievements: [],
        hasPlayedBefore: false,
        lastSessionDuration: null
    }},
    tooltip() {
        let totalProtons = layers.p.getTotalAchievementValue().toLocaleString()
        return totalProtons + " Protons<br>" + player.p.completedAchievements.length + " Achievements"
    },
    nodeStyle: {
        background: "linear-gradient(#00d2ff, #00458e, #0d011a)",
        backgroundOrigin: "border-box",
        borderColor: "rgba(0, 210, 255, 0.4)",
        color: "rgb(255, 255, 255)"
    },
    color: "#00ffcc",
    requires: new Decimal("(e^1.796e308)2"),
    resource: "protons",
    baseResource: "currencies",
    baseAmount() {return player.points},
    type: "normal",
    exponent: 0.5,
    gainMult() {
        mult = new Decimal(1)
        return mult
    },
    gainExp() {
        exp = new Decimal(1)
        return exp
    },
    branches:[''],
    row: 0,
    layerShown(){return true},
    getTotalAchievementValue() {
        let total = 0
        if (!player.p || !player.p.completedAchievements || !layers.p || !layers.p.customAchievements) return 0
        
        let allAchs = Object.values(layers.p.customAchievements)
        player.p.completedAchievements.forEach(unlockedId => {
            let found = allAchs.find(ac => ac.id === unlockedId)
            if (found && typeof found.rarity === "number" && found.rarity !== Infinity) {
                total += found.rarity
            }
        })
        return total
    },
    update(diff) {
        if (!window.hasQuickSessionSetup && player && player.p) {
            window.hasQuickSessionSetup = true
            window.sessionStartTime = Date.now()
            let wasPlayedBefore = player.p.hasPlayedBefore
            if (wasPlayedBefore && player.p.lastSessionDuration !== null && player.p.lastSessionDuration <= 5000) {
                if (player.p.completedAchievements && !player.p.completedAchievements.includes("quick")) {
                    player.p.completedAchievements.push("quick")
                }
            }
            player.p.lastSessionDuration = null
            player.p.hasPlayedBefore = true
            let recordLeave = function() {
                if (wasPlayedBefore && player && player.p) {
                    player.p.lastSessionDuration = Date.now() - window.sessionStartTime
                    save()
                }
            }
            window.addEventListener("beforeunload", recordLeave)
            window.addEventListener("pagehide", recordLeave)
        }

        let activeLayer = this.layer
        let list = layers[activeLayer].customAchievements
        if (!list) return

        if (!window.hasRightClickContainerSetup) {
            window.hasRightClickContainerSetup = true
            window.addEventListener('contextmenu', function () {
                if (player && player.p && player.p.completedAchievements && !player.p.completedAchievements.includes("rclik")) {
                    player.p.completedAchievements.push("rclik")
                }
            })
            window.addEventListener('click', function (e) {
                let halfWidth = window.innerWidth / 2
                if (e.clientX > halfWidth) {
                    if (player && player.p && player.p.completedAchievements && !player.p.completedAchievements.includes("rclik")) {
                        player.p.completedAchievements.push("rclik")
                    }
                }
            })
        }

        Object.keys(list).forEach(key => {
            let ac = list[key]
            if (player[activeLayer].completedAchievements && !player[activeLayer].completedAchievements.includes(ac.id)) {
                if (ac.isClickAch) return
                if (ac.isRNG) {
                    let canRoll = true
                    if (ac.reqId && !player[activeLayer].completedAchievements.includes(ac.reqId)) {
                        canRoll = false
                    }
                    if (canRoll && Math.random() < (1 / ac.chancePerSec) * diff) {
                        player[activeLayer].completedAchievements.push(ac.id)
                    }
                } else {
                    if (typeof ac.done === "function" && ac.done()) {
                        player[activeLayer].completedAchievements.push(ac.id)
                        if (ac.id === "begin") {
                            save()
                        }
                    }
                }
            }
        })
        if (!window.lastCompletedAchs) {
            window.lastCompletedAchs = (player.timePlayed < 1) ? [] : [...player.p.completedAchievements]
        } else {
            player.p.completedAchievements.forEach(achId => {
                if (!window.lastCompletedAchs.includes(achId)) {
                    window.lastCompletedAchs.push(achId)
                    let found = Object.values(layers.p.customAchievements).find(ac => ac.id === achId)
                    if (found) {
                        let c = found.color || "#00ffcc"
                        let valText = (found.rarity === 0 || found.rarity === Infinity) ? "Value: &empty;" : `Value: ${found.rarity.toLocaleString()}`
                        let iconHTML = `<div style="font-size: 26px; width: 32px; text-align: center; color: ${c}; flex-shrink: 0;">${found.icon || "◎"}</div>`
                        if (found.is3DCube) {
                            iconHTML = `
                            <div style="width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                                    <polygon points="12 2 22 7 22 17 12 22 2 17 2 7" />
                                    <polyline points="2 7 12 12 22 7" />
                                    <line x1="12" y1="12" x2="12" y2="22" />
                                </svg>
                            </div>`
                        }

                        let popupHTML = `
                            <div class="custom-ach-card" style="background:#161616; border:2px solid ${c}; border-radius:6px; padding:10px 14px; display:flex; align-items:center; gap:14px; text-align:left; font-family:monospace; box-shadow:inset 0 0 10px rgba(0,0,0,0.6), 0 0 12px rgba(0,0,0,0.85);">
                                ${iconHTML}
                                <div style="flex:1;">
                                    <div style="color:${c}; font-weight:bold; font-size:15px; text-shadow:0 0 4px ${c};">${found.name}</div>
                                    <div style="color:#ffffff; font-size:12px; margin-top:2px;">${valText} &bull; <span style="color:#4ef072; font-weight:bold;">Achievement Unlocked!</span></div>
                                    <div style="color:#cccccc; font-style:italic; font-size:11px; margin-top:2px;">${found.desc}</div>
                                </div>
                            </div>
                        `
                        doPopup("none", popupHTML, "", 5, "transparent")
                    }
                }
            })
            if (player.p.completedAchievements.length < window.lastCompletedAchs.length) {
                window.lastCompletedAchs = [...player.p.completedAchievements]
            }
        }
    },
    customAchievements: {
        1: {
            name: "A start.",
            desc: "There is a 100% chance you get this. Yay!",
            rarity: 1,
            color: "#4f4f4f",
            icon: "●",
            id: "start",
            done() { return true }
        },
        2: {
            name: "An achievement!",
            desc: "Get at least one achievement.",
            rarity: 2,
            color: "#858585",
            icon: "◎",
            id: "ach01",
            done() { return player.p.completedAchievements.length >= 1 }
        },
        3: {
            name: "Lucky",
            desc: "A 1/10 chance to get this per second.",
            rarity: 20,
            color: "#858585",
            icon: "◎",
            id: "rng1",
            isRNG: true,
            chancePerSec: 10
        },
        4: {
            name: "Quite lucky",
            desc: "A 1/50 chance to get this per second when you have 'Lucky' unlocked.",
            rarity: 80,
            color: "#858585",
            icon: "◎",
            id: "rng2",
            isRNG: true,
            chancePerSec: 50,
            reqId: "rng1"
        },
        5: {
            name: "Very lucky",
            desc: "1/250 chance to get this per second when you have 'Quite lucky' unlocked.",
            rarity: 320,
            color: "#858585",
            icon: "◎",
            id: "rng3",
            isRNG: true,
            chancePerSec: 250,
            reqId: "rng2"
        },
        6: {
            name: "Remember to keep a backup",
            desc: "Export your save.",
            rarity: 4,
            rewardDesc: "Unlock an input box.",
            color: "#858585",
            icon: "◎",
            id: "bakup",
        },
        7: {
            name: "Follow instructions",
            desc: "Do what the man said.",
            rarity: 308,
            color: "#858585",
            icon: "◎",
            id: "ins",
        },
        8: {
            name: "Made the Right Click/Tap",
            desc: "Tap on the right side of the screen or right click.",
            rarity: 3,
            color: "#858585",
            icon: "◎",
            id: "rclik",
        },
        9: {
            name: "Achievement Unlocked 4",
            desc: 'Type "elephant" in the input.',
            rarity: 8,
            color: "#858585",
            icon: "◎",
            id: "achun",
        },
        10: {
            name: "Morse",
            desc: 'Type ".- -.-. .... .. . ...- . -- . -. - ..." somewhere.',
            rarity: 222,
            color: "#858585",
            icon: "◎",
            id: "ms4ac",
        },
        11: {
            name: "Insanely lucky",
            desc: "1/5000 chance to get this per second when you have 'Very lucky' unlocked.",
            rarity: 2560,
            color: "#e33b3b",
            icon: "■",
            id: "rng4",
            isRNG: true,
            chancePerSec: 5000,
            reqId: "rng3"
        },
        12: {
            name: "What the!",
            desc: "Don't act like you don't know what you inputted... Hint: Add the digits of the value, multiply by 3 and add 4, then input that.",
            rarity: 14916,
            color: "#cf7a1d",
            icon: "⬠",
            id: "what",
        },
        13: {
            name: "Ridiculously lucky",
            desc: "1/111,111 chance to get this per second when you have 'Insanely lucky' unlocked.",
            rarity: 40960,
            color: "#8a13a3",
            icon: "⬢",
            id: "rng5",
            isRNG: true,
            chancePerSec: 111111,
            reqId: "rng4"
        },
        /* 14: {
            name: " ",
            desc: " ",
            rarity: 90000,
            color: "#14a377",
            icon: "◉",
            id: " ",
        }, */
        15: {
            name: "Impossibly lucky",
            desc: "1/13,983,816 chance to get this per millisecond when you have 'Ridiculously lucky' unlocked.",
            rarity: 655360,
            color: "#c91ca3",
            icon: "❖",
            id: "rng6",
            isRNG: true,
            chancePerSec: 13983.816,
            reqId: "rng5"
        },
        /* 16: {
            name: " ",
            desc: " ",
            rarity: 1000000,
            color: "#a89519",
            icon: "✦",
            id: " ",
        }, */
        17: {
            name: "You're too lucky...",
            desc: "1/292,201,338 chance to get this per millisecond when you have 'Impossibly lucky' unlocked.",
            rarity: 10485760,
            color: "#54ab16",
            icon: "★",
            id: "rng7",
            isRNG: true,
            chancePerSec: 292201.338,
            reqId: "rng6"
        },
        /* 18: {
            name: " ",
            desc: " ",
            rarity: 15000000,
            color: "#1669ab",
            icon: "✪",
            id: " ",
        },
        19: {
            name: " ",
            desc: " ",
            rarity: 50000000,
            color: "#c8d424",
            icon: "✴",
            id: " ",
        },
        20: {
            name: " ",
            desc: " ",
            rarity: 100000000,
            color: "#103c82",
            icon: "✵",
            id: " ",
        },
        21: {
            name: " ",
            desc: " ",
            rarity: 400000000,
            color: "#5b378c",
            icon: "❈",
            id: " ",
        },
        22: {
            name: " ",
            desc: " ",
            rarity: 800000000,
            color: "#4f1f4b",
            icon: "✸",
            id: " ",
        },
        23: {
            name: " ",
            desc: " ",
            rarity: 5000000000,
            color: "#437d77",
            is3DCube: true,
            id: " ",
        },
        24: {
            name: " ",
            desc: " ",
            rarity: 40000000000,
            color: "#620f0f",
            icon: "▲",
            id: " ",
        },
        25: {
            name: "Scripter",
            desc: "What would a scripter do?",
            rarity: 222222222222,
            color: "#dedede",
            icon: "⚙",
            id: "scipt",
        },
        26: {
            name: "The end.",
            desc: "Obtain every other achievement.",
            rewardDesc: "Unlock Loops on the main tree. (soon)",
            rarity: Infinity,
            color: "#360540",
            icon: "✹",
            id: "thend",
            done() { return false }
        },
        27: {
            name: "The start...?",
            desc: "Have exactly -1 achievements at once. Wait, what?",
            rewardDesc: "Unlock the Input Box++. (soon)",
            rarity: 0,
            color: "#360540",
            icon: "✹",
            id: "thart",
            done() { return false }
        }, */
        28: {
            name: "Hippopotomonstrosesquippedaliophobia",
            desc: "Type the longest word (pneumonoultramicroscopicsilicovolcanoconiosis) in the input.",
            rarity: 1050,
            color: "#e33b3b",
            icon: "■",
            id: "longw",
        },
        29: {
            name: "The True Beginning",
            desc: "Get at least 10 achievements.",
            rewardDesc: "Unlock a new layer.",
            rarity: 1001,
            color: "#e33b3b",
            icon: "■",
            id: "begin",
            done() { return player.p.completedAchievements.length >= 10 }
        },
        30: {
            name: "42",
            desc: "Import the meaning of life.",
            rarity: 42,
            color: "#858585",
            icon: "◎",
            id: "42",
        },
        31: {
            name: "Nostalgia",
            desc: 'You feel like playing it again. Import a save from the oldest game by [name]366.',
            rarity: 366,
            color: "#858585",
            icon: "◎",
            id: "old",
        },
        32: {
            name: "Overload",
            desc: "Input overload. No, not literally!",
            rarity: 1200,
            color: "#e33b3b",
            icon: "■",
            id: "int",
        },
        33: {
            name: "No, this does nothing. Wait...",
            desc: "Repeated attempts does make something work??",
            rarity: 1500,
            color: "#e33b3b",
            icon: "■",
            id: "try",
        },
        34: {
            name: "Knife's edge",
            desc: "Be careful.",
            rarity: 1750,
            color: "#e33b3b",
            icon: "■",
            id: "woah",
        },
        35: {
            name: "Pay respect",
            desc: "Thank you. (import only)",
            rarity: 389,
            color: "#858585",
            icon: "◎",
            id: "pr",
        },
        36: {
            name: "Color the text",
            desc: "Turn a darker text into a ligher one.",
            rarity: 2250,
            color: "#e33b3b",
            icon: "■",
            id: "c1",
        },
        37: {
            name: "Going backwards",
            desc: "Type backwards in the input.",
            rarity: 444,
            color: "#858585",
            icon: "◎",
            id: "hca?!",
        },
        38: {
            name: "Start's Achievement",
            desc: "Buy that upgrade in Start.",
            rarity: 777,
            color: "#858585",
            icon: "◎",
            id: "stach"
        },
        39: {
            name: "Useful information",
            desc: "Import something within this achievement ui.",
            rarity: 500,
            color: "#858585",
            icon: "◎",
            id: "ui"
        },
        40: {
            name: "Find the achievement",
            desc: "Where can you get this?",
            rarity: 750,
            color: "#858585",
            icon: "◎",
            id: "find1"
        },
        41: {
            name: "Alphabet",
            desc: "Type the whole alphabet.",
            rarity: 333,
            color: "#858585",
            icon: "◎",
            id: "alpha"
        },
        42: {
            name: "Hi, I came for an achievement! Ok bye",
            desc: "Enter, leave.",
            rarity: 1250,
            color: "#e33b3b",
            icon: "■",
            id: "quick",
        },
        43: {
            name: "Achievement^2",
            desc: "Encode achievement with itself.",
            rarity: 10112,
            color: "#cf7a1d",
            icon: "⬠",
            id: "ach^2"
        },
        44: {
            name: "Achievements! I love achievements even more!",
            desc: "Buy the final Start upgrade.",
            rarity: 33333,
            color: "#8a13a3",
            icon: "⬢",
            id: "stac2",
        },
    },
    milestones: {
        0: {
            requirementDescription: "100 protons",
            effectDescription: "Just getting started...",
            done() { return layers.p.getTotalAchievementValue() >= 100 }
        },
        1: {
            requirementDescription: "10,000 protons",
            effectDescription: "Unlocked Start yet?",
            done() { return layers.p.getTotalAchievementValue() >= 1e4 }
        },
        2: {
            requirementDescription: "1,000,000 protons",
            effectDescription: "Unlocked Loop Start yet?",
            done() { return layers.p.getTotalAchievementValue() >= 1e6 }
        },
        3: {
            requirementDescription: "100,000,000 protons",
            effectDescription: "Unlocked Loop End yet?",
            done() { return layers.p.getTotalAchievementValue() >= 1e8 }
        },
        4: {
            requirementDescription: "1e10 protons",
            effectDescription: "Unlocked En- wait, how do you escape a loop?",
            done() { return layers.p.getTotalAchievementValue() >= 1e10 }
        },
        5: {
            requirementDescription: "1e12 protons",
            effectDescription: "You made it out...",
            done() { return layers.p.getTotalAchievementValue() >= 1e10 }
        },
    },
    tabFormat: {
        "Achievements": {
            content: [
                ["raw-html", function() {
                    let totalVal = layers.p.getTotalAchievementValue().toLocaleString()
                    let hue = Math.floor((Date.now() / 15) % 360)
                    let rainbowColor = `hsl(${hue}, 95%, 60%)`
                    let rainbowGlow = `hsla(${hue}, 95%, 60%, 0.4)`

                    return `<div style="font-family: monospace; font-size: 18px; margin-bottom: 12px; font-weight: bold; color: ${rainbowColor}; text-shadow: 0 0 8px ${rainbowGlow};">You have ${totalVal} protons.<br>(total achievement value)</div>`
                }],
                ["raw-html", function() {
                    let htmlStr = `<div style="display: flex; flex-direction: column; gap: 6px; width: 100%; max-width: 600px; margin: 0 auto; text-align: left; font-family: monospace;">`
                    let targetLayerObj = layers.p
                    if (!targetLayerObj || !targetLayerObj.customAchievements) return ""
                    let sortedAchievements = Object.values(targetLayerObj.customAchievements).sort((a, b) => {
                        let aVal = a.rarity === Infinity ? 9e20 : a.rarity
                        let bVal = b.rarity === Infinity ? 9e20 : b.rarity
                        if (aVal === 0) return 1
                        if (bVal === 0) return -1
                        return aVal - bVal
                    })
                    sortedAchievements.forEach(ac => {
                        let isObtained = player.p.completedAchievements ? player.p.completedAchievements.includes(ac.id) : false
                        let chanceText = (ac.rarity === 0 || ac.rarity === Infinity) ? "Value: ∅" : `Value: ${ac.rarity.toLocaleString()}`
                        let statusText = isObtained ? "unlocked!" : "locked"
                        let opacity = isObtained ? "1.5" : "0.5"
                        
                        let renderIcon = `<div style="font-size: 26px; width: 32px; text-align: center;">${ac.icon}</div>`
                        if (ac.is3DCube) {
                            renderIcon = `
                            <div style="width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${ac.color || '#fff'}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                                    <polygon points="12 2 22 7 22 17 12 22 2 17 2 7" />
                                    <polyline points="2 7 12 12 22 7" />
                                    <line x1="12" y1="12" x2="12" y2="22" />
                                </svg>
                            </div>`
                        }

                        let rewardText = ac.rewardDesc ? `<div style="font-size: 11px; color: #e6c229; margin-top: 2px; font-weight: bold;">Reward: ${ac.rewardDesc}</div>` : ""
                        let acKey = Object.keys(targetLayerObj.customAchievements).find(k => targetLayerObj.customAchievements[k].id === ac.id) || ac.id
                        let clickAction = ac.isClickAch ? `onclick="layers.p.customAchievements[${acKey}].click()"` : ""
                        let glowStyle = ac.isClickAch ? `onmouseenter="this.style.boxShadow='0 0 12px ${ac.color || '#fff'}', inset 0 0 10px rgba(0,0,0,0.6)'; this.style.filter='brightness(1.15)'" onmouseleave="this.style.boxShadow='inset 0 0 10px rgba(0,0,0,0.6)'; this.style.filter='none'"` : ""

                        htmlStr += `
                        <div ${glowStyle} ${clickAction} style="display: flex; align-items: center; justify-content: space-between; background: #161616; border: 2px solid ${ac.color || '#fff'}; border-radius: 6px; padding: 8px 12px; color: ${ac.color || '#fff'}; opacity: ${opacity}; box-shadow: inset 0 0 10px rgba(0,0,0,0.6); transition: all 0.2s ease; cursor: ${ac.isClickAch ? 'pointer' : 'default'};">
                            <div style="display: flex; align-items: center; gap: 14px;">
                                ${renderIcon}
                                <div>
                                    <div style="font-size: 16px; font-weight: bold; text-shadow: 0 0 4px ${ac.color || '#fff'};">${ac.name}</div>
                                    <div style="font-size: 12px; color: #fff; margin-top: 2px;">
                                        ${chanceText} • <span style="color: ${isObtained ? '#4ef072' : '#888'}; font-weight: ${isObtained ? 'bold' : 'normal'}">${statusText}</span>
                                    </div>
                                    <div style="font-size: 11px; color: #ccc; margin-top: 1px; font-style: italic;">${ac.desc}</div>
                                    ${rewardText}
                                </div>
                            </div>
                            <div style="text-align: right; font-size: 11px; color: #666; line-height: 1.3;">
                                <div>ID: ${ac.id}</div>
                            </div>
                        </div>`
                    })
                    htmlStr += `</div>`
                    return htmlStr
                }]
            ]
        },
        "Milestones": {
            content: [
                ["raw-html", function() {
                    let totalVal = layers.p.getTotalAchievementValue().toLocaleString()
                    let hue = Math.floor((Date.now() / 15) % 360)
                    let rainbowColor = `hsl(${hue}, 95%, 60%)`
                    let rainbowGlow = `hsla(${hue}, 95%, 60%, 0.4)`

                    let htmlStr = `<div style="font-family: monospace; font-size: 18px; margin-bottom: 12px; font-weight: bold; color: ${rainbowColor}; text-shadow: 0 0 8px ${rainbowGlow};">You have ${totalVal} protons.<br>(total achievement value)</div>`
                    htmlStr += `<div style="display: flex; flex-direction: column; gap: 8px; width: 100%; max-width: 450px; margin: 0 auto; font-family: monospace;">`

                    let msList = layers.p.milestones
                    if (msList) {
                        Object.keys(msList).forEach(id => {
                            let ms = msList[id]
                            let isDone = hasMilestone("p", id)
                            let cardStyle = isDone
                                ? `background: #222222; border: 2px solid ${rainbowColor}; color: ${rainbowColor}; text-shadow: 0 0 6px ${rainbowGlow}; box-shadow: inset 0 0 12px rgba(255, 255, 255, 0.12); opacity: 1;`
                                : `background: #141414; border: 2px solid #555555; color: #888888; opacity: 0.7;`
                            
                            let statusLabel = isDone ? "unlocked" : "locked"

                            htmlStr += `
                            <div style="${cardStyle} border-radius: 6px; padding: 12px 16px; text-align: center;">
                                <div style="font-size: 16px; font-weight: bold;">${ms.requirementDescription}</div>
                                <div style="font-size: 13px; margin-top: 4px;">${ms.effectDescription}</div>
                                <div style="font-size: 10px; margin-top: 6px; opacity: 0.8;">[${statusLabel}]</div>
                            </div>`
                        })
                    }

                    htmlStr += `</div>`
                    return htmlStr
                }]
            ]
        }
    },
})

addLayer("i", {
    name: "input",
    symbol: "I",
    position: 0,
    startData() { return {
        unlocked: true,
        points: new Decimal(0),
        inputText: "",
        failedAttempts: 0
    }},
    tooltip: "Input Box",
    color: "#e6c229",
    row: 'side',
    resource: "output boxes",
    type: "none",
    layerShown() { 
        return player.p.completedAchievements.includes("bakup")
    },
    tabFormat: [
        ["raw-html", function() {
            let activeLayer = this.layer
            let htmlStr = `
            <div style="display: flex; flex-direction: column; align-items: center; gap: 12px; margin: 20px auto; max-width: 400px; font-family: monospace;">
                <input 
                    id="text-input-field"
                    type="text" 
                    placeholder="Whenever you are ready!" 
                    style="width: 100%; padding: 10px; background: #161616; border: 2px solid #e6c229; border-radius: 6px; color: #fff; font-family: monospace; font-size: 14px; text-align: center; box-shadow: inset 0 0 8px rgba(0,0,0,0.8);"
                />
                <button 
                    onclick="
                        let val = document.getElementById('text-input-field').value;
                        player['${activeLayer}'].inputText = val;
                        let cleanVal = val.trim();
                        let cleanValLower = cleanVal.toLowerCase();
                        let matched = false;
                        
                        if (cleanVal.length >= 512) {
                            matched = true;
                            if (player.p && player.p.completedAchievements && !player.p.completedAchievements.includes('int')) {
                                player.p.completedAchievements.push('int');
                                player['${activeLayer}'].inputText = '';
                                document.getElementById('text-input-field').value = '';
                            }
                        } else if (cleanValLower === 'elephant') {
                            matched = true;
                            if (player.p && player.p.completedAchievements && !player.p.completedAchievements.includes('achun')) {
                                player.p.completedAchievements.push('achun');
                                player['${activeLayer}'].inputText = '';
                                document.getElementById('text-input-field').value = '';
                            }
                        } else if (cleanValLower === '.- -.-. .... .. . ...- . -- . -. - ...') {
                            matched = true;
                            if (player.p && player.p.completedAchievements && !player.p.completedAchievements.includes('ms4ac')) {
                                player.p.completedAchievements.push('ms4ac');
                                player['${activeLayer}'].inputText = '';
                                document.getElementById('text-input-field').value = '';
                            }
                        } else if (cleanValLower === 'pneumonoultramicroscopicsilicovolcanoconiosis') {
                            matched = true;
                            if (player.p && player.p.completedAchievements && !player.p.completedAchievements.includes('longw')) {
                                player.p.completedAchievements.push('longw');
                                player['${activeLayer}'].inputText = '';
                                document.getElementById('text-input-field').value = '';
                            }
                        } else if (cleanVal === '67') {
                            matched = true;
                            if (player.p && player.p.completedAchievements && !player.p.completedAchievements.includes('what')) {
                                player.p.completedAchievements.push('what');
                                player['${activeLayer}'].inputText = '';
                                document.getElementById('text-input-field').value = '';
                            }
                        } else if (cleanVal === 'Whenever you are ready!') {
                            matched = true;
                            if (player.p && player.p.completedAchievements && !player.p.completedAchievements.includes('c1')) {
                                player.p.completedAchievements.push('c1');
                                player['${activeLayer}'].inputText = '';
                                document.getElementById('text-input-field').value = '';
                            }
                        } else if (cleanValLower === 'tnemeveihca') {
                            matched = true;
                            if (player.p && player.p.completedAchievements && !player.p.completedAchievements.includes('hca?!')) {
                                player.p.completedAchievements.push('hca?!');
                                player['${activeLayer}'].inputText = '';
                                document.getElementById('text-input-field').value = '';
                            }
                        } else if (cleanValLower === 'abcdefghijklmnopqrstuvwxyz') {
                            matched = true;
                            if (player.p && player.p.completedAchievements && !player.p.completedAchievements.includes('alpha')) {
                                player.p.completedAchievements.push('alpha');
                                player['${activeLayer}'].inputText = '';
                                document.getElementById('text-input-field').value = '';
                            }
                        } else if (cleanValLower === 'aeoqiqiyiam') {
                            matched = true;
                            if (player.p && player.p.completedAchievements && !player.p.completedAchievements.includes('ach^2')) {
                                player.p.completedAchievements.push('ach^2');
                                player['${activeLayer}'].inputText = '';
                                document.getElementById('text-input-field').value = '';
                            }
                        }
                        
                        if (cleanVal !== '') {
                            if (matched) {
                                player['${activeLayer}'].failedAttempts = 0;
                            } else {
                                if (player['${activeLayer}'].failedAttempts === undefined) player['${activeLayer}'].failedAttempts = 0;
                                player['${activeLayer}'].failedAttempts++;
                                if (player['${activeLayer}'].failedAttempts >= 3) {
                                    if (player.p && player.p.completedAchievements && !player.p.completedAchievements.includes('try')) {
                                        player.p.completedAchievements.push('try');
                                    }
                                    player['${activeLayer}'].failedAttempts = 0;
                                }
                                player['${activeLayer}'].inputText = '';
                                document.getElementById('text-input-field').value = '';
                            }
                        }
                    "
                    onmouseenter="this.style.backgroundColor='#e6c229'; this.style.color='#161616';"
                    onmouseleave="this.style.backgroundColor='transparent'; this.style.color='#e6c229';"
                    style="padding: 8px 16px; background: transparent; border: 2px solid #e6c229; border-radius: 6px; color: #e6c229; font-family: monospace; font-size: 13px; font-weight: bold; cursor: pointer; transition: all 0.2s ease;"
                >
                    confirm
                </button>
            </div>`
            return htmlStr
        }]
    ]
})

addLayer("s", {
    name: "start",
    symbol: "S",
    position: 1,
    startData() { return {
        unlocked: true,
        points: new Decimal(0),
    }},
    tooltip: "Start",
    nodeStyle: {
        background: "linear-gradient(#14a377, #0d5c43, #041a13)",
        backgroundOrigin: "border-box",
        borderColor: "rgba(20, 163, 119, 0.4)",
        color: "rgb(255, 255, 255)"
    },
    color: "#14a377",
    requires: new Decimal(1),
    resource: "starts",
    baseResource: "qlay",
    baseAmount() { return player.points },
    type: "normal",
    exponent: 0.222,
    row: 1,
    layerShown() { 
        return player.p.completedAchievements.includes("begin")
    },
    gainMult() {
        let mult = new Decimal(1)
        if (hasUpgrade('s', 21)) mult = mult.times(upgradeEffect('s', 21))
        if (hasUpgrade('s', 23)) mult = mult.times(upgradeEffect('s', 23))
        if (hasUpgrade('s', 24)) mult = mult.times(100)
        if (hasMilestone('ls', 0)) mult = mult.times(buyableEffect('s', 11))
        if (hasMilestone('ls', 1)) mult = mult.times(buyableEffect('s', 13))

        let inNegLoop = player.le.points.gte(1) && !hasUpgrade('le', 14)
        if (inNegLoop) {
            let negExp = hasUpgrade('le', 13) ? -0.01 : -0.1
            mult = mult.max(1).pow(negExp)
        } else {
            if (hasMilestone('ls', 4)) mult = mult.pow(0)
            else if (hasMilestone('ls', 3)) mult = mult.pow(0.15)
            else if (hasMilestone('ls', 2)) mult = mult.pow(0.3)
            else if (hasMilestone('ls', 1)) mult = mult.pow(0.5)
            else if (hasMilestone('ls', 0)) mult = mult.pow(0.75)
        }

        if (hasUpgrade('le', 11)) mult = mult.times(upgradeEffect('le', 11))

        if (hasMilestone('ls', 3) && getBuyableAmount('s', 22).gte(1)) {
            let eff = buyableEffect('s', 22)
            let newSlog = mult.slog(10).add(eff).min(1.79e308)
            let layer = newSlog.floor()
            let rem = newSlog.sub(layer).toNumber()
            mult = Decimal.fromComponents(1, layer.toNumber(), Math.pow(10, rem))
        }
        return mult
    },
    gainExp() {
        let exp = new Decimal(1)
        return exp
    },
    passiveGeneration() {
        let Gen = 0
        if (hasUpgrade('s', 13)) Gen = 1
        return Gen
    },
    resetsNothing() { return true },
    onPrestige(gain) {
        player.points = new Decimal(0)
    },
    hotkeys: [
        { key: "s", description: "S: Reset for Starts", onPress() { if (canReset(this.layer)) doReset(this.layer) } },
    ],
    upgrades: {
        11: {
            title: "Begin.",
            description: "Start getting 0.2 qlay/s. ",
            cost: new Decimal(0),
        },
        12: {
            title: "Is this the world's most generic upgrade?",
            description: "x2 qlay/s.",
            cost: new Decimal(3),
        },
        13: {
            title: "This is getting boring.",
            description: "x2.5 qlay/s, and automatically generate starts.",
            cost: new Decimal(10),
        },
        14: {
            title: "Achievements! I love achievements!",
            description: "Get a free achievement when you buy this!",
            cost: new Decimal(50),
            onPurchase() {
                if (player.p && player.p.completedAchievements && !player.p.completedAchievements.includes("stach")) {
                    player.p.completedAchievements.push("stach")
                }
            }
        },
        21: {
            title: "Restarting",
            description: "Boost start gain based on your starts.",
            cost: new Decimal(200),
            effect() {
                return player.s.points.add(1).pow(0.25)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id)) + "x" },
        },
        22: {
            title: "This might be unfair for those without luck achievements",
            description: "Protons boost qlay gain. (Capped at x25)",
            cost: new Decimal(1000),
            effect() {
                return new Decimal(layers.p.getTotalAchievementValue()).add(1).pow(0.3).min(25)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id)) + "x" },
        },
        23: {
            title: "Is this the inflation starter pack?",
            description: "qlay boosts start gain.",
            cost: new Decimal(2000),
            effect() {
                return player.points.add(1).pow(0.2)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id)) + "x" },
        },
        24: {
            title: "So, what are achievements anyway?",
            description: "x100 qlay and start gain, and unlock an achievement.",
            cost: new Decimal(10000),
            onPurchase() {
                if (player.p && player.p.completedAchievements && !player.p.completedAchievements.includes("stac2")) {
                    player.p.completedAchievements.push("stac2")
                }
            },
        },
    },
    buyables: {
        11: {
            title: "Generi<i>c++</i>",
            cost(x) {
                return new Decimal(100).times(Decimal.pow(4, x))
            },
            display() {
                return "Double qlay and start gain.<br>Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " starts<br>Amount: " + formatWhole(getBuyableAmount(this.layer, this.id)) + "<br>Effect: " + format(buyableEffect(this.layer, this.id)) + "x"
            },
            canAfford() {
                return player[this.layer].points.gte(this.cost())
            },
            buy() {
                player[this.layer].points = player[this.layer].points.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
            effect(x) {
                let eff = Decimal.pow(2, x)
                if (x.gte(1) && hasMilestone('ls', 2)) eff = eff.times(buyableEffect('s', 21))
                return eff
            },
            unlocked() {
                return hasMilestone('ls', 0)
            },
        },
        12: {
            title: "Is this a reference?",
            cost(x) {
                return new Decimal(1e4).times(Decimal.pow(6, x))
            },
            display() {
                return "Triple qlay gain.<br>Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " starts<br>Amount: " + formatWhole(getBuyableAmount(this.layer, this.id)) + "<br>Effect: " + format(buyableEffect(this.layer, this.id)) + "x"
            },
            canAfford() {
                return player[this.layer].points.gte(this.cost())
            },
            buy() {
                player[this.layer].points = player[this.layer].points.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
            effect(x) {
                let eff = Decimal.pow(3, x)
                if (x.gte(1) && hasMilestone('ls', 2)) eff = eff.times(buyableEffect('s', 21))
                return eff
            },
            unlocked() {
                return hasMilestone('ls', 1)
            },
        },
        13: {
            title: "Can we \"End\" this soon?",
            cost(x) {
                return new Decimal(1e4).times(Decimal.pow(6, x))
            },
            display() {
                return "Triple start gain.<br>Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " starts<br>Amount: " + formatWhole(getBuyableAmount(this.layer, this.id)) + "<br>Effect: " + format(buyableEffect(this.layer, this.id)) + "x"
            },
            canAfford() {
                return player[this.layer].points.gte(this.cost())
            },
            buy() {
                player[this.layer].points = player[this.layer].points.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
            effect(x) {
                let eff = Decimal.pow(3, x)
                if (x.gte(1) && hasMilestone('ls', 2)) eff = eff.times(buyableEffect('s', 21))
                return eff
            },
            unlocked() {
                return hasMilestone('ls', 1)
            },
        },
        21: {
            title: "Oh my god it's Generic Upgrade Simulator",
            cost(x) {
                return new Decimal(0)
            },
            display() {
                let req = getBuyableAmount(this.layer, this.id).add(1)
                return "Multiply the effects of the first 3 buyables.<br>Cost: free!<br>Req: Level " + formatWhole(req) + " on the 3 previous buyables<br>Amount: " + formatWhole(getBuyableAmount(this.layer, this.id)) + "<br>Effect: " + format(buyableEffect(this.layer, this.id)) + "x"
            },
            canAfford() {
                let nextLv = getBuyableAmount(this.layer, this.id).add(1)
                return getBuyableAmount(this.layer, 11).gte(nextLv)
                    && getBuyableAmount(this.layer, 12).gte(nextLv)
                    && getBuyableAmount(this.layer, 13).gte(nextLv)
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gte(1000)) {
                    let minPrev = getBuyableAmount(this.layer, 11)
                        .min(getBuyableAmount(this.layer, 12))
                        .min(getBuyableAmount(this.layer, 13))
                    if (minPrev.gt(amt)) setBuyableAmount(this.layer, this.id, minPrev)
                } else {
                    setBuyableAmount(this.layer, this.id, amt.add(1))
                }
            },
            effect(x) {
                return Decimal.pow(5, x)
            },
            unlocked() {
                return hasMilestone('ls', 2)
            },
        },
        22: {
            title: "It was never a theory",
            cost(x) {
                return new Decimal(10000).tetrate(new Decimal(1).add(x.times(0.001)))
            },
            display() {
                return "Tetrate start gain by +^^0.25 per level.<br>Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " starts<br>Amount: " + formatWhole(getBuyableAmount(this.layer, this.id)) + "<br>Effect: ^^" + format(buyableEffect(this.layer, this.id))
            },
            canAfford() {
                return player[this.layer].points.gte(this.cost())
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gte(100)) {
                    let maxLv = player[this.layer].points.slog(10000).sub(1).div(0.001).floor().add(1)
                    if (maxLv.gt(amt)) {
                        setBuyableAmount(this.layer, this.id, maxLv)
                    }
                } else {
                    player[this.layer].points = player[this.layer].points.sub(this.cost())
                    setBuyableAmount(this.layer, this.id, amt.add(1))
                }
            },
            effect(x) {
                return new Decimal(1).add(x.times(0.25))
            },
            unlocked() {
                return hasMilestone('ls', 3)
            },
        },
    },
    tabFormat: [
        "main-display",
        function() {
            if (hasUpgrade(this.layer, 13)) return ""
            return "prestige-button"
        },
        "blank",
        "upgrades",
        "blank",
        "buyables"
    ],
    update(diff) {
        if (hasUpgrade('s', 13)) generatePoints(this.layer, diff)
        let inNegLoop = player.le.points.gte(1) && !hasUpgrade('le', 14)
        if (hasMilestone('ls', 2) && !inNegLoop) {
            let upgs = new Array(11, 12, 13, 14, 21, 22, 23, 24)
            for (let i = 0; i < upgs.length; i++) {
                let id = upgs[i]
                if (!hasUpgrade('s', id) && player.s.points.gte(tmp.s.upgrades[id].cost)) {
                    player.s.upgrades.push(id)
                }
            }

            if (getBuyableAmount('s', 21).gte(1000)) {
                if (player.s.points.gte(100)) {
                    let max11 = player.s.points.div(100).log(4).floor().add(1)
                    if (max11.gt(getBuyableAmount('s', 11))) setBuyableAmount('s', 11, max11)
                }
                if (player.s.points.gte(1e4)) {
                    let max12 = player.s.points.div(1e4).log(6).floor().add(1)
                    if (max12.gt(getBuyableAmount('s', 12))) setBuyableAmount('s', 12, max12)
                    if (max12.gt(getBuyableAmount('s', 13))) setBuyableAmount('s', 13, max12)
                }
            } else {
                let buys = new Array(11, 12, 13)
                for (let i = 0; i < buys.length; i++) {
                    let id = buys[i]
                    if (tmp.s.buyables[id].canAfford) {
                        setBuyableAmount('s', id, getBuyableAmount('s', id).add(1))
                    }
                }
            }

            if (getBuyableAmount('s', 21).gte(100) && tmp.s.buyables[21].canAfford) {
                layers.s.buyables[21].buy()
            }
            if (getBuyableAmount('s', 22).gte(100) && tmp.s.buyables[22].canAfford) {
                layers.s.buyables[22].buy()
            }
        }
    },
})

addLayer("ls", {
    name: "loopstart",
    symbol: "LS",
    position: 1,
    startData() { return {
        unlocked: true,
        points: new Decimal(0),
    }},
    tooltip: "Loop Start",
    nodeStyle: {
        background: "linear-gradient(#4ef072, #259e41, #092e12)",
        backgroundOrigin: "border-box",
        borderColor: "rgba(78, 240, 114, 0.45)",
        color: "rgb(255, 255, 255)"
    },
    color: "#4ef072",
    requires() {
        let reqs = [
            new Decimal(1e7),
            new Decimal(5e10),
            new Decimal(2.5e9),
            new Decimal("1.25e12407656"),
        ]
        let idx = player.ls.points.toNumber()
        return reqs[idx] || new Decimal("(e^1.79e308)2")
    },
    resource: "loop starts",
    baseResource: "starts",
    baseAmount() { return player.s.points },
    type: "static",
    base: 1,
    exponent: 1,
    canBuyMax() { return false },
    row: 2,
    hotkeys: [
        { key: "l", description: "L: Reset for Loop Starts", onPress() { if (canReset(this.layer)) doReset(this.layer) } },
    ],
    layerShown() { 
        return hasUpgrade('s', 24) || hasMilestone('p', 2) || player.ls.points.gte(1) || player.le.points.gte(1)
    },
    gainMult() {
        let mult = new Decimal(1)
        return mult
    },
    gainExp() {
        let exp = new Decimal(1)
        return exp
    },
    resetsNothing() { return true },
    onPrestige(gain) {
        player.points = new Decimal(0)
        layerDataReset("s")
    },
    milestones: {
        0: {
            requirementDescription: "1 Loop Start",
            effectDescription: "Debuff: ^0.75 qlay and start gain. Buff: Unlock a new buyable in starts.",
            done() { return player.ls.points.gte(1) },
        },
        1: {
            requirementDescription: "2 Loop Starts",
            effectDescription: "Debuff: ^0.5 qlay and start gain. Buff: Unlock 2 new buyables in starts.",
            done() { return player.ls.points.gte(2) },
        },
        2: {
            requirementDescription: "3 Loop Starts",
            effectDescription: "Debuff: ^0.3 qlay and start gain. Buff: Unlock a new buyable and automatically buy all start upgrades + first 3 buyables.",
            done() { return player.ls.points.gte(3) },
        },
        3: {
            requirementDescription: "4 Loop Starts",
            effectDescription: "Debuff: ^0.15 qlay and start gain. Buff: Unlock the last buyable.",
            done() { return player.ls.points.gte(4) },
        },
        4: {
            requirementDescription: "5 Loop Starts",
            effectDescription: "Debuff: ^0 qlay and start gain. Buff: End the loop.",
            done() { return player.ls.points.gte(5) },
        },
    },
})

addLayer("le", {
    name: "loopend",
    symbol: "LE",
    position: 1,
    startData() {
        return {
            unlocked: true,
            points: new Decimal(0),
        }
    },
    tooltip: "Loop End",
    nodeStyle: {
        background: "linear-gradient(#f04e72, #9e2541, #2e0912)",
        backgroundOrigin: "border-box",
        borderColor: "rgba(240, 78, 114, 0.45)",
        color: "rgb(255, 255, 255)"
    },
    color: "#f04e72",
    requires: new Decimal(5),
    resource: "loop ends",
    baseResource: "loop starts",
    baseAmount() { return player.ls.points },
    type: "normal",
    exponent: 0.5,
    getResetGain() {
        if (player.ls.points.lt(5)) return new Decimal(0)
        return player.ls.points.sqrt().times(tmp.le.gainMult).pow(tmp.le.gainExp).floor()
    },
    getNextAt() {
        let nextGain = new Decimal(layers.le.getResetGain()).add(1)
        return nextGain.root(tmp.le.gainExp).div(tmp.le.gainMult).pow(2).ceil().max(5)
    },
    canReset() {
        return player.ls.points.gte(5)
    },
    row: 3,
    layerShown() {
        return hasMilestone('ls', 4) || player.le.points.gte(1) || player.le.total.gte(1) || player.le.upgrades.length > 0
    },
    hotkeys: [
        { key: "e", description: "E: Reset for Loop Ends", onPress() { if (canReset(this.layer)) doReset(this.layer) } },
    ],
    resetsNothing() { return true },
    onPrestige(gain) {
        player.points = new Decimal(0)
        layerDataReset("s")
        layerDataReset("ls")
        player.ls.milestones = []
    },
    gainMult() {
        let mult = new Decimal(1)
        if (hasUpgrade('le', 12)) mult = mult.times(upgradeEffect('le', 12))
        if (hasUpgrade('le', 13)) mult = mult.times(10)
        return mult
    },
    gainExp() {
        return new Decimal(1)
    },
    upgrades: {
        11: {
            title: "Uhm. What.",
            description: "Loop Ends and Starts boost qlay and start gain after the negative exponent!",
            cost: new Decimal(1),
            effect() {
                return player.le.points.add(1).pow(1000).times(player.s.points.add(1).pow(1.05))
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id)) + "x" },
        },
        12: {
            title: "Oh my god it's boost time",
            description: "Protons boost Loop End gain. (Capped at x5)",
            cost: new Decimal(3),
            effect() {
                return new Decimal(layers.p.getTotalAchievementValue()).add(1).pow(0.15).min(5)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id)) + "x" },
            unlocked() { return hasUpgrade('le', 11) },
        },
        13: {
            title: "Let's just make this easier...",
            description: "Loop Start debuffs are weaker.",
            cost: new Decimal(15),
            unlocked() { return hasUpgrade('le', 12) },
        },
        14: {
            title: "The... end.",
            description: "Unlock.. End.",
            cost: new Decimal(50),
            unlocked() { return hasUpgrade('le', 13) },
        },
    },
})

addLayer("e", {
    name: "end",
    symbol: "E",
    position: 1,
    startData() {
        return {
            unlocked: true,
            points: new Decimal(0),
        }
    },
    tooltip: "End",
    nodeStyle: {
        background: "linear-gradient(#a31440, #5c0d26, #1a040b)",
        backgroundOrigin: "border-box",
        borderColor: "rgba(163, 20, 64, 0.4)",
        color: "rgb(255, 255, 255)"
    },
    color: "#a31440",
    requires: new Decimal(100),
    resource: "ends",
    baseResource: "loop ends",
    baseAmount() { return player.le.points },
    type: "normal",
    exponent: 0.5,
    row: 4,
    layerShown() {
        return hasUpgrade('le',14) || player.e.points.gte(1)
    },
    gainMult() {
        return new Decimal(1)
    },
    gainExp() {
        return new Decimal(1)
    },
})