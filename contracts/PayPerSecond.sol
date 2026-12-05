// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract PayPerSecond {
    struct Service {
        uint256 id;
        string name;
        string category;
        address payable provider;
        uint256 ratePerSecond; // wei per second
        bool active;
    }

    struct Session {
        uint256 startTime;
        uint256 deposit;
        bool active;
    }

    struct UserSessionView {
        uint256 serviceId;
        bool active;
        uint256 startTime;
        uint256 deposit;
        uint256 elapsed;
        uint256 cost;
        uint256 remaining;
    }

    Service[] public services;
    mapping(address => mapping(uint256 => Session)) public sessions;
    mapping(address => uint256) public providerBalances;

    uint256 public totalSessions;
    uint256 public totalSeconds;
    uint256 public totalVolume;

    event ServiceAdded(uint256 indexed serviceId, address indexed provider, string name, uint256 ratePerSecond);
    event SessionStarted(address indexed user, uint256 indexed serviceId, uint256 deposit, uint256 startTime);
    event SessionStopped(address indexed user, uint256 indexed serviceId, uint256 elapsedSeconds, uint256 cost, uint256 refund);
    event ProviderWithdrawn(address indexed provider, uint256 amount);

    constructor() {
        _add("Netflix Stream", "Video", payable(0x000000000000000000000000000000000000dEaD), 0.00005 ether);
        _add("ChatGPT Pro", "AI", payable(0x000000000000000000000000000000000000dEaD), 0.0001 ether);
        _add("Spotify HiFi", "Music", payable(0x000000000000000000000000000000000000dEaD), 0.00002 ether);
        _add("Bloomberg Pro", "News", payable(0x000000000000000000000000000000000000dEaD), 0.00001 ether);
    }

    function _add(string memory name, string memory category, address payable provider, uint256 rate) internal {
        uint256 id = services.length;
        services.push(Service(id, name, category, provider, rate, true));
        emit ServiceAdded(id, provider, name, rate);
    }

    /// Anyone can list a service; earnings go to the caller.
    function addService(string calldata name, string calldata category, uint256 ratePerSecond) external {
        require(ratePerSecond > 0, "Rate 0");
        require(bytes(name).length > 0 && bytes(name).length <= 40, "Bad name");
        _add(name, category, payable(msg.sender), ratePerSecond);
    }

    function getServicesCount() external view returns (uint256) {
        return services.length;
    }

    function getAllServices() external view returns (Service[] memory) {
        return services;
    }

    function startSession(uint256 serviceId) external payable {
        require(serviceId < services.length, "Invalid service");
        Service storage s = services[serviceId];
        require(s.active, "Service inactive");
        require(!sessions[msg.sender][serviceId].active, "Session already active");
        require(msg.value >= s.ratePerSecond, "Deposit < 1s of usage");

        sessions[msg.sender][serviceId] = Session(block.timestamp, msg.value, true);
        emit SessionStarted(msg.sender, serviceId, msg.value, block.timestamp);
    }

    function stopSession(uint256 serviceId) external {
        Session storage ses = sessions[msg.sender][serviceId];
        require(ses.active, "No active session");

        uint256 elapsed = block.timestamp - ses.startTime;
        if (elapsed == 0) elapsed = 1;

        uint256 cost = elapsed * services[serviceId].ratePerSecond;
        if (cost > ses.deposit) cost = ses.deposit;
        uint256 refund = ses.deposit - cost;

        // effects first
        ses.active = false;
        ses.deposit = 0;
        ses.startTime = 0;
        providerBalances[services[serviceId].provider] += cost;
        totalSessions += 1;
        totalSeconds += elapsed;
        totalVolume += cost;

        if (refund > 0) {
            (bool ok, ) = payable(msg.sender).call{value: refund}("");
            require(ok, "Refund failed");
        }

        emit SessionStopped(msg.sender, serviceId, elapsed, cost, refund);
    }

    function withdrawProviderFunds() external {
        uint256 amount = providerBalances[msg.sender];
        require(amount > 0, "Nothing to withdraw");
        providerBalances[msg.sender] = 0;
        (bool ok, ) = payable(msg.sender).call{value: amount}("");
        require(ok, "Withdraw failed");
        emit ProviderWithdrawn(msg.sender, amount);
    }

    function getCurrentUsage(address user, uint256 serviceId)
        public
        view
        returns (bool active, uint256 elapsed, uint256 cost, uint256 remaining)
    {
        Session memory ses = sessions[user][serviceId];
        if (!ses.active) return (false, 0, 0, 0);
        elapsed = block.timestamp - ses.startTime;
        cost = elapsed * services[serviceId].ratePerSecond;
        if (cost >= ses.deposit) {
            cost = ses.deposit;
            remaining = 0;
        } else {
            remaining = ses.deposit - cost;
        }
        return (true, elapsed, cost, remaining);
    }

    /// One call to restore UI state after a page refresh.
    function getUserSessions(address user) external view returns (UserSessionView[] memory out) {
        uint256 n = services.length;
        out = new UserSessionView[](n);
        for (uint256 i = 0; i < n; i++) {
            Session memory ses = sessions[user][i];
            (bool active, uint256 elapsed, uint256 cost, uint256 remaining) = getCurrentUsage(user, i);
            out[i] = UserSessionView(i, active, ses.startTime, ses.deposit, elapsed, cost, remaining);
        }
    }

    function getProtocolStats() external view returns (uint256, uint256, uint256, uint256) {
        return (services.length, totalSessions, totalSeconds, totalVolume);
    }
}
