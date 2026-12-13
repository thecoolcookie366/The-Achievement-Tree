let modInfo = {
	name: "The Achievement Tree",
	author: "thecoolcookie366",
	pointsName: "qlay",
	modFiles: ["layers.js", "tree.js"],

	discordName: "Cookie's Creations Server",
	discordLink: "https://discord.gg/aUbDYX5Z3a",
	initialStartPoints: new Decimal (1), // Used for hard resets and new players
	offlineLimit: 296280,  // In hours
}

// Set your version in num and name
let VERSION = {
	num: "1.00",
	name: "The [a.] Update",
}

let changelog = `<h1>Changelog:</h1><br>
	<br>
	<h3>Changelog Guide: vA.BC </h3><br>
	A = big update <br>
	B = medium update <br>
	C = small update <br>
	<br>
	<h1>v1.00</h1><br>
		- Woohoo! New game! Have fun.<br>
		<br>`

let winText = `<i>Now what? The end has been rea- oh. Achievements are left to complete.</i>`

// If you add new functions anywhere inside of a layer, and those functions have an effect when called, add them here.
// (The ones here are examples, all official functions are already taken care of)
var doNotCallTheseFunctionsEveryTick = ["blowUpEverything"]

function getStartPoints(){
    return new Decimal(modInfo.initialStartPoints)
}

// Determines if it should show points/sec
function canGenPoints(){
	return true
}

// Calculate points/sec!
function getPointGen() {
	if(!canGenPoints())
		return new Decimal(0)

	let gain = new Decimal(0)
	if (hasUpgrade('s', 11)) gain = gain.add(0.2)
	if (hasUpgrade('s', 12)) gain = gain.times(2)
	if (hasUpgrade('s', 13)) gain = gain.times(2.5)
	if (hasUpgrade('s', 22)) gain = gain.times(upgradeEffect('s', 22))
	if (hasUpgrade('s', 24)) gain = gain.times(100)
	if (hasMilestone('ls', 0)) gain = gain.times(buyableEffect('s', 11))
	if (hasMilestone('ls', 1)) gain = gain.times(buyableEffect('s', 12))

	let inNegLoop = player.le.points.gte(1) && !hasUpgrade('le', 14)
	if (inNegLoop) {
		let negExp = hasUpgrade('le', 13) ? -0.01 : -0.1
		gain = gain.max(1).pow(negExp)
	} else {
		if (hasMilestone('ls', 4)) gain = gain.pow(0)
		else if (hasMilestone('ls', 3)) gain = gain.pow(0.15)
		else if (hasMilestone('ls', 2)) gain = gain.pow(0.3)
		else if (hasMilestone('ls', 1)) gain = gain.pow(0.5)
		else if (hasMilestone('ls', 0)) gain = gain.pow(0.75)
	}

	if (hasUpgrade('le', 11)) gain = gain.times(upgradeEffect('le', 11))
	return gain
}


// You can add non-layer related variables that should to into "player" and be saved here, along with default values
function addedPlayerData() { return {
}}

// Display extra things at the top of the page
var displayThings = [
]

// Determines when the game "ends"
function isEndgame() {
	return player.e.points.gte(1)
}



// Less important things beyond this point!

// Style for the background, can be a function
var backgroundStyle = {

}

// You can change this if you have things that can be messed up by long tick lengths
function maxTickLength() {
	return(3600) // Default is 1 hour which is just arbitrarily large
}

// Use this if you need to undo inflation from an older version. If the version is older than the version that fixed the issue,
// you can cap their current resources with this.
function fixOldSave(oldVersion){
}