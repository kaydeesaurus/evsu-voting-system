// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * Stores vote commitments (hashes) for audit — only the deployer/backend wallet may write.
 */
contract VotingRegistry {
    address public owner;
    mapping(bytes32 => bool) public recordedVotes;

    event VoteRecorded(
        bytes32 indexed voteHash,
        uint256 indexed electionId,
        address indexed recorder,
        uint256 timestamp
    );

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }

    function recordVote(bytes32 voteHash, uint256 electionId) external onlyOwner {
        require(!recordedVotes[voteHash], "Vote already recorded");
        recordedVotes[voteHash] = true;
        emit VoteRecorded(voteHash, electionId, msg.sender, block.timestamp);
    }

    function isRecorded(bytes32 voteHash) external view returns (bool) {
        return recordedVotes[voteHash];
    }
}
